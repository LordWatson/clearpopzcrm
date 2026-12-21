import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Check, Copy, KeyRound } from 'lucide-react';
import { confirmDialog } from '@/components/confirm-dialog';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useClipboard } from '@/hooks/use-clipboard';
import { formatDate, formatDateTime } from '@/lib/dates';

type Token = {
    id: number;
    name: string;
    created_by: string | null;
    created_at: string;
    last_used_at: string | null;
};

const examplePayload = `{
  "external_id": "1001",
  "number": "#1001",
  "status": "paid",
  "currency": "USD",
  "placed_at": "2026-12-21T14:05:00Z",
  "customer": {
    "email": "jane@example.com",
    "first_name": "Jane",
    "last_name": "Doe",
    "phone": "+1 555 0100",
    "company": "Acme Ltd"
  },
  "items": [
    { "sku": "POP-01", "name": "Popz Classic", "quantity": 2, "unit_price": 12.50 }
  ],
  "shipping": 4.99,
  "tax": 2.50,
  "total": 32.49,
  "shipping_address": {
    "line1": "1 High Street", "city": "Springfield",
    "postal_code": "12345", "country": "US"
  }
}`;

export default function ApiKeys({
    tokens,
    endpoint,
}: {
    tokens: Token[];
    endpoint: string;
}) {
    // Flashed once by the server right after a key is created; gone on the next visit.
    const newKey = usePage().flash?.apiKey as string | undefined;
    const [copied, copy] = useClipboard();
    const form = useForm({ name: '' });

    const revoke = async (token: Token) => {
        const ok = await confirmDialog({
            title: `Revoke "${token.name}"?`,
            description:
                'Anything still using this key will stop being able to post orders straight away.',
            confirmLabel: 'Revoke',
            tone: 'destructive',
        });

        if (ok) {
            router.delete(`/settings/api-keys/${token.id}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <>
            <Head title="API keys" />
            <h1 className="sr-only">API keys</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="API keys"
                    description="Keys the website uses to send orders to the CRM."
                />

                {newKey && (
                    <Alert>
                        <KeyRound />
                        <AlertTitle>Copy your new key now</AlertTitle>
                        <AlertDescription>
                            <p>It is only shown this once.</p>
                            <div className="mt-2 flex w-full items-center gap-2">
                                <code className="min-w-0 flex-1 rounded-md bg-muted px-3 py-2 font-mono text-xs break-all">
                                    {newKey}
                                </code>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => copy(newKey)}
                                >
                                    {copied ? <Check /> : <Copy />}
                                    {copied ? 'Copied' : 'Copy'}
                                </Button>
                            </div>
                        </AlertDescription>
                    </Alert>
                )}

                <form
                    className="flex items-end gap-2"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post('/settings/api-keys', {
                            preserveScroll: true,
                            onSuccess: () => form.reset(),
                        });
                    }}
                >
                    <div className="grid flex-1 gap-2">
                        <Label htmlFor="key-name">Name</Label>
                        <Input
                            id="key-name"
                            required
                            placeholder="e.g. Website checkout"
                            value={form.data.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                        />
                    </div>
                    <Button type="submit" disabled={form.processing}>
                        Create key
                    </Button>
                </form>
                <InputError message={form.errors.name} />

                {tokens.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        No keys yet.
                    </p>
                ) : (
                    <ul className="border-t border-border">
                        {tokens.map((token) => (
                            <li
                                key={token.id}
                                className="flex items-center justify-between gap-3 border-b border-border py-3"
                            >
                                <div className="flex min-w-0 flex-col">
                                    <span className="text-sm font-medium">
                                        {token.name}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        Created {formatDate(token.created_at)}
                                        {token.created_by &&
                                            ` by ${token.created_by}`}{' '}
                                        ·{' '}
                                        {token.last_used_at
                                            ? `last used ${formatDateTime(token.last_used_at)}`
                                            : 'never used'}
                                    </span>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => revoke(token)}
                                >
                                    Revoke
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="space-y-4">
                <Heading
                    variant="small"
                    title="Sending orders"
                    description="Have the website POST each order as JSON when it is placed. Posting the same external_id again updates that order, so retries and status changes are safe."
                />
                <pre className="overflow-x-auto rounded-xl bg-ink p-4 font-mono text-xs leading-relaxed text-ink-foreground">
                    {`POST ${endpoint}
Authorization: Bearer <your key>
Content-Type: application/json
Accept: application/json

${examplePayload}`}
                </pre>
                <p className="text-[13px] text-muted-foreground">
                    Required: <code>external_id</code>,{' '}
                    <code>customer.email</code>, <code>items</code> (name,
                    quantity, unit_price) and <code>total</code>. Status is one
                    of pending, paid, fulfilled, cancelled or refunded. The
                    response is <code>201</code> for a new order and{' '}
                    <code>200</code> for an update; <code>422</code> lists any
                    invalid fields.
                </p>
            </div>
        </>
    );
}

ApiKeys.layout = {
    breadcrumbs: [{ title: 'API keys', href: '/settings/api-keys' }],
};
