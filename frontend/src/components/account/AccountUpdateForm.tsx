'use client';

import {
  createAccount,
  deleteAccount,
  updateSelectedAccount,
} from '@/src/helper/api';
import React, { useEffect, useMemo, useState } from 'react';
import { useNotification } from '@/src/components/common/NotificationProvider';
import FormSelect from '@/src/components/common/FormSelect';
import {
  AccountActionRequest,
  AccountActionResponse,
  AccountsListItem,
} from '@/src/types/account';
import ConfirmationDialog from '@/src/components/common/ConfirmationDialog';
import { formatCurrency } from '@/src/helper/currency';
import useDisplayCurrency from '@/src/hooks/useDisplayCurrency';

type PendingAccountAction = {
  action: 'create' | 'select' | 'delete';
  accountId?: number;
};

export default function AccountUpdateForm({
  accountsData,
  fetchAccountData,
}: {
  accountsData: AccountsListItem[];
  fetchAccountData: () => Promise<void>;
}) {
  const { showNotification } = useNotification();
  const currency = useDisplayCurrency();

  const [actionType, setActionType] = useState<'create' | 'select' | 'delete'>(
    'create',
  );
  const [selectedAccountId, setSelectedAccountId] = useState<number>(
    accountsData.find((item) => !item.selected)?.id ?? accountsData[0]?.id ?? 0,
  );
  const [pendingAction, setPendingAction] =
    useState<PendingAccountAction | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);

  const availableAccounts = useMemo(
    () => accountsData.filter((item) => !item.selected),
    [accountsData],
  );

  useEffect(() => {
    if (actionType === 'select' || actionType === 'delete') {
      if (availableAccounts[0]) setSelectedAccountId(availableAccounts[0].id);
    } else {
      const defaultAccount =
        availableAccounts[0] ?? availableAccounts.find((item) => item.selected);
      if (defaultAccount) setSelectedAccountId(defaultAccount.id);
    }
  }, [actionType, availableAccounts]);

  const accountUpdateFormSubmission = (
    event: React.SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault(); // prevent page refresh

    const request: AccountActionRequest = {
      account_id: selectedAccountId as number,
    };

    setPendingAction({
      action: actionType,
      accountId: actionType === 'create' ? undefined : request.account_id,
    });
  };

  const confirmAccountAction = async () => {
    if (!pendingAction || isExecuting) return;

    setIsExecuting(true);
    let response: AccountActionResponse | null;
    try {
      switch (pendingAction.action) {
        case 'create':
          response = await createAccount();
          break;
        case 'select':
          response = await updateSelectedAccount({
            account_id: pendingAction.accountId!,
          });
          break;
        case 'delete':
          response = await deleteAccount({
            account_id: pendingAction.accountId!,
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

    setPendingAction(null);
    if (response.message) {
      showNotification(response.message);
    }

    await fetchAccountData();
  };

  const pendingAccount = pendingAction?.accountId
    ? accountsData.find((item) => item.id === pendingAction.accountId)
    : undefined;
  const actionLabel =
    pendingAction?.action === 'select' ? 'switch' : pendingAction?.action;

  return (
    <>
      <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20 sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-100">
            Account settings
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Create, select, or remove an account.
          </p>
        </div>
        <form
          className="flex flex-col gap-5"
          onSubmit={accountUpdateFormSubmission}
        >
          {(actionType === 'select' || actionType === 'delete') &&
            accountsData.length > 1 && (
              <FormSelect
                label="Account"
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

          <FormSelect
            label="Action"
            id="action"
            name="action"
            value={actionType}
            onChange={(e) =>
              setActionType(e.target.value as 'create' | 'select' | 'delete')
            }
          >
            <option value="create">Create</option>
            {accountsData.length > 1 && (
              <>
                <option value="delete">Delete</option>
                <option value="select">Select</option>
              </>
            )}
          </FormSelect>

          <button
            className="mt-1 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            type="submit"
          >
            Review account action
          </button>
        </form>
      </section>
      <ConfirmationDialog
        isOpen={pendingAction !== null}
        title={`Confirm ${actionLabel ?? 'account action'}`}
        description={
          pendingAction?.action === 'delete'
            ? 'Only an empty, non-selected account can be deleted.'
            : 'Review the account action before you continue.'
        }
        confirmLabel={
          pendingAction?.action === 'delete'
            ? 'Delete account'
            : `Confirm ${actionLabel ?? 'action'}`
        }
        isConfirming={isExecuting}
        onCancel={() => setPendingAction(null)}
        onConfirm={confirmAccountAction}
      >
        {pendingAction && (
          <dl className="divide-y divide-white/5 rounded-xl border border-white/10 bg-slate-950/50 px-4">
            <div className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-slate-400">Action</dt>
              <dd className="font-medium capitalize text-slate-100">
                {actionLabel}
              </dd>
            </div>
            {pendingAction.action === 'create' ? (
              <p className="py-3 text-sm text-slate-300">
                A new account will be created and selected.
              </p>
            ) : (
              <>
                <div className="flex justify-between gap-4 py-3 text-sm">
                  <dt className="text-slate-400">Account</dt>
                  <dd className="font-medium text-slate-100">
                    Account {pendingAction.accountId}
                  </dd>
                </div>
                {pendingAccount && (
                  <div className="flex justify-between gap-4 py-3 text-sm">
                    <dt className="text-slate-400">Current balance</dt>
                    <dd className="font-medium text-slate-100">
                      {formatCurrency(Number(pendingAccount.balance), currency)}
                    </dd>
                  </div>
                )}
                {pendingAction.action === 'delete' && (
                  <p className="py-3 text-sm text-rose-300">
                    This permanently removes the account. Its balance must be
                    zero before it can be deleted.
                  </p>
                )}
                {pendingAction.action === 'select' && (
                  <p className="py-3 text-sm text-slate-300">
                    This account will become your selected account.
                  </p>
                )}
              </>
            )}
          </dl>
        )}
      </ConfirmationDialog>
    </>
  );
}
