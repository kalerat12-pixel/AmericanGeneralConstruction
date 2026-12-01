"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { sendProof, updateOrder } from "@/app/admin/actions";
import { ALL_STATUSES, STATUS_LABELS } from "@/lib/order-status";
import { CARRIERS } from "@/lib/tracking";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Button } from "@/components/ui/button";

type State = { error?: string; ok?: string };

/**
 * Submits via onSubmit instead of the form `action` prop: React resets forms
 * after an action, which would visually revert controlled selects to their
 * initial values.
 */
function submitWith(dispatch: (fd: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
}

function Result({ state }: { state: State }) {
  if (state.error) return <p role="alert" className="text-sm font-medium text-danger">{state.error}</p>;
  if (state.ok) return <p role="status" className="text-sm font-medium text-success">{state.ok}</p>;
  return null;
}

export function StatusForm({ order }: { order: { id: string; status: string; carrier: string | null; trackingNumber: string | null } }) {
  const [state, action, pending] = useActionState<State, FormData>(updateOrder, {});
  // Controlled so values survive React's automatic form reset after an error.
  const [status, setStatus] = useState(order.status);
  const [carrier, setCarrier] = useState(order.carrier ?? "");
  const [tracking, setTracking] = useState(order.trackingNumber ?? "");
  const [notify, setNotify] = useState(true);
  return (
    <form onSubmit={submitWith(action)} className="space-y-4">
      <input type="hidden" name="orderId" value={order.id} />
      <Field label="Status" htmlFor="status">
        <Select id="status" name="status" value={status} onChange={(e) => setStatus(e.target.value)}>
          {ALL_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </Select>
      </Field>
      <div className="grid grid-cols-[120px_1fr] gap-3">
        <Field label="Carrier" htmlFor="carrier">
          <Select id="carrier" name="carrier" value={carrier} onChange={(e) => setCarrier(e.target.value)}>
            <option value="">—</option>
            {CARRIERS.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        </Field>
        <Field label="Tracking number" htmlFor="trackingNumber">
          <Input id="trackingNumber" name="trackingNumber" value={tracking} onChange={(e) => setTracking(e.target.value)} maxLength={64} />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="notify" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="h-4 w-4 accent-ink" /> Email the customer about status changes
      </label>
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save changes"}</Button>
      <Result state={state} />
    </form>
  );
}

export function ProofForm({ orderId, defaultMessage, resend }: { orderId: string; defaultMessage: string; resend: boolean }) {
  const [state, action, pending] = useActionState<State, FormData>(sendProof, {});
  const [message, setMessage] = useState(defaultMessage);
  return (
    <form onSubmit={submitWith(action)} encType="multipart/form-data" className="space-y-4">
      <input type="hidden" name="orderId" value={orderId} />
      <Field label="Proof image" htmlFor="proof" optional hint="PNG or JPG up to 5 MB. Leave empty to use the customer's on-screen preview.">
        <input id="proof" name="proof" type="file" accept="image/png,image/jpeg" className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-sand file:px-4 file:py-2 file:font-semibold" />
      </Field>
      <Field label="Message to customer" htmlFor="message" optional>
        <Textarea id="message" name="message" rows={3} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="e.g. We thickened the thin lines slightly so they print cleanly." />
      </Field>
      <Button type="submit" variant="accent" disabled={pending}>{pending ? "Sending…" : resend ? "Send revised proof" : "Send proof to customer"}</Button>
      <Result state={state} />
    </form>
  );
}
