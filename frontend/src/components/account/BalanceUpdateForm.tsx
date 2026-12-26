'use client';

import {
  depositBalance,
  transferBalance,
  withdrawBalance,
} from '@/src/helper/api';
import React, { useEffect, useState } from 'react';
import { useNotification } from '@/src/components/common/NotificationProvider';
import FormInput from '@/src/components/common/FormInput';
import FormSelect from '@/src/components/common/FormSelect';
import { AccountsListItem, BalanceUpdateResponse } from '@/src/types/account';
import ConfirmationDialog from '@/src/components/common/ConfirmationDialog';
import { formatCurrency } from '@/src/helper/currency';
import useDisplayCurrency from '@/src/hooks/useDisplayCurrency';

type PendingBalanceUpdate = {
  action: 'deposit' | 'withdraw' | 'transfer';
  amount: number;
  destinationAccountId?: number;
};

export default function BalanceUpdateForm({
  accountsData,
  fetchAccountData,
}: {
  accountsData: AccountsListItem[];
  fetchAccountData: () => Promise<void>;
}) {
  const { showNotification } = useNotification();
  const currency = useDisplayCurrency();

  const [updateType, setUpdateType] = useState<
    'deposit' | 'withdraw' | 'transfer'
  >('deposit');
  const [selectedAccountId, setSelectedAccountId] = useState<number>(
    accountsData.find((item) => !item.selected)?.id ?? accountsData[0]?.id ?? 0,
  );

  const availableAccounts = accountsData.filter((item) => !item.selected);
  const activeAccount =
    accountsData.find((item) => item.selected) ?? accountsData[0];
  const [pendingUpdate, setPendingUpdate] =
    useState<PendingBalanceUpdate | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);

  useEffect(() => {
    if (accountsData.length === 0) return;
    if (updateType === 'transfer' && availableAccounts.length === 0) {
      setUpdateType('deposit');
      setSelectedAccountId(accountsData[0].id);
    }
    if (
      availableAccounts.length > 0 &&
      !availableAccounts.some((item) => item.id === selectedAccountId)
    ) {
      setSelectedAccountId(availableAccounts[0].id);
    }
  }, [updateType, accountsData, availableAccounts, selectedAccountId]);

  const balanceUpdateFormSubmission = (
    event: React.SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault(); // prevent page refresh

    const formData = new FormData(event.target);

    const amount = parseFloat(formData.get('amount') as string);
    if (!Number.isFinite(amount) || amount <= 0) {
      showNotification('Enter an amount greater than zero.');
      return;
    }

    switch (updateType) {
      case 'deposit':
      case 'withdraw':
        setPendingUpdate({ action: updateType, amount });
        break;
      case 'transfer': {
        const accountId = formData.get('account');

        if (accountId === null) {
          showNotification('Select an account to transfer to.');
          return;
        }

        setPendingUpdate({
          action: 'transfer',
          amount,
          destinationAccountId: parseFloat(accountId as string),
        });
        break;
      }
      default:
        console.error(
          "balance update form's action value was unexpected, something went wrong",
        );
        return;
    }
  };

  const confirmBalanceUpdate = async () => {
    if (!pendingUpdate || isExecuting) return;

    setIsExecuting(true);
    let response: BalanceUpdateResponse | null;
    try {
      switch (pendingUpdate.action) {
        case 'deposit':
          response = await depositBalance({ amount: pendingUpdate.amount });
          break;
        case 'withdraw':
          response = await withdrawBalance({ amount: pendingUpdate.amount });
          break;
        case 'transfer':
          response = await transferBalance({
            amount: pendingUpdate.amount,
            account_id: pendingUpdate.destinationAccountId!,
          });
          break;
      }
    } catch {
      showNotification(
        'Error encountered while executing account update, please try again.',
      );
      return;
    } finally {
      setIsExecuting(false);
    }

    if (response === null) {
      showNotification(
        'Error encountered while executing account update, please try again.',
      );
      return;
    }

    setPendingUpdate(null);
    if (response.message) {
      showNotification(response.message);
    }

    await fetchAccountData();
  };

  if (!activeAccount) {
    return (
      <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 text-sm text-slate-400 shadow-xl shadow-black/20">
        No account is available to update.
      </section>
    );
  }

  return (
    <>
      <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20 sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-100">Manage funds</h2>
          <p className="mt-1 text-sm text-slate-400">
            Deposit, withdraw, or transfer money between accounts.
          </p>
        </div>
        <form
          className="flex flex-col gap-5"
          onSubmit={balanceUpdateFormSubmission}
        >
          <FormInput
            label="Amount"
            id="amount"
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
          />

          <FormSelect
            label="Action"
            id="action"
            name="action"
            value={updateType}
            onChange={(e) =>
              setUpdateType(
                e.target.value as 'deposit' | 'withdraw' | 'transfer',
              )
            }
          >
            <option value="deposit">Deposit</option>
            <option value="withdraw">Withdraw</option>
            {availableAccounts.length >= 1 && (
              <option value="transfer">Transfer</option>
            )}
          </FormSelect>

          {updateType === 'transfer' && (
            <FormSelect
              label="Destination Account"
              id="account"
              name="account"
              value={String(selectedAccountId)}
              onChange={(e) => setSelectedAccountId(parseInt(e.target.value))}
            >
              {availableAccounts.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.id}
                </option>
              ))}
            </FormSelect>
          )}

          <button
            className="mt-1 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            type="submit"
          >
            Review balance change
          </button>
        </form>
      </section>
      <ConfirmationDialog
        isOpen={pendingUpdate !== null}
        title="Confirm balance change"
        description="Review the account and amount before you apply this change."
        confirmLabel={`Confirm ${pendingUpdate?.action ?? 'change'}`}
        isConfirming={isExecuting}
        onCancel={() => setPendingUpdate(null)}
        onConfirm={confirmBalanceUpdate}
      >
        {pendingUpdate && activeAccount && (
          <dl className="divide-y divide-white/5 rounded-xl border border-white/10 bg-slate-950/50 px-4">
            <div className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-slate-400">Action</dt>
              <dd className="font-medium capitalize text-slate-100">
                {pendingUpdate.action}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-slate-400">Amount</dt>
              <dd className="font-medium text-slate-100">
                {formatCurrency(pendingUpdate.amount, currency)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-slate-400">
                {pendingUpdate.action === 'transfer'
                  ? 'From account'
                  : 'Account'}
              </dt>
              <dd className="font-medium text-slate-100">
                Account {activeAccount.id}
              </dd>
            </div>
            {pendingUpdate.action === 'transfer' && (
              <>
                <div className="flex justify-between gap-4 py-3 text-sm">
                  <dt className="text-slate-400">To account</dt>
                  <dd className="font-medium text-slate-100">
                    Account {pendingUpdate.destinationAccountId}
                  </dd>
                </div>
                {(() => {
                  const destination = accountsData.find(
                    (account) =>
                      account.id === pendingUpdate.destinationAccountId,
                  );
                  return destination ? (
                    <>
                      <div className="flex justify-between gap-4 py-3 text-sm">
                        <dt className="text-slate-400">Destination balance</dt>
                        <dd className="font-medium text-slate-100">
                          {formatCurrency(
                            Number(destination.balance),
                            currency,
                          )}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-3 text-sm">
                        <dt className="font-medium text-slate-200">
                          Destination balance after
                        </dt>
                        <dd className="font-semibold text-slate-100">
                          {formatCurrency(
                            Number(destination.balance) + pendingUpdate.amount,
                            currency,
                          )}
                        </dd>
                      </div>
                    </>
                  ) : null;
                })()}
              </>
            )}
            <div className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-slate-400">Current balance</dt>
              <dd className="font-medium text-slate-100">
                {formatCurrency(Number(activeAccount.balance), currency)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3 text-sm">
              <dt className="font-medium text-slate-200">
                {pendingUpdate.action === 'transfer'
                  ? 'Source balance after'
                  : 'Estimated balance after'}
              </dt>
              <dd className="font-semibold text-slate-100">
                {formatCurrency(
                  Number(activeAccount.balance) +
                    (pendingUpdate.action === 'deposit'
                      ? pendingUpdate.amount
                      : -pendingUpdate.amount),
                  currency,
                )}
              </dd>
            </div>
          </dl>
        )}
      </ConfirmationDialog>
    </>
  );
}
