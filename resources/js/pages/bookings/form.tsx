import { Form, Head, Link, router, useForm } from '@inertiajs/react';
import { X } from 'lucide-react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

type Booking = {
    id: number;
    customer_name: string;
    phone: string;
    starts_at: string;
    guest_count: number;
    package: string;
    payment_status: string;
    notes: string | null;
    salesperson_name: string;
};

type PaymentStatus = {
    value: string;
    label: string;
};

type Salesperson = {
    id: number;
    name: string;
};

type Props = {
    booking: Booking | null;
    salespeople: Salesperson[];
    paymentStatuses: PaymentStatus[];
};

function formatDateTimeInput(value: string | undefined): string {
    if (!value) {
        return '';
    }

    return value.replace(' ', 'T').slice(0, 16);
}

export default function BookingForm({
    booking,
    salespeople,
    paymentStatuses,
}: Props) {
    const action = booking ? `/bookings/${booking.id}` : '/bookings';
    const method = booking ? 'put' : 'post';
    const newSalesperson = useForm({ name: '' });

    function addSalesperson(): void {
        newSalesperson.post('/salespeople', {
            preserveScroll: true,
            onSuccess: () => newSalesperson.reset(),
        });
    }

    function removeSalesperson(salesperson: Salesperson): void {
        if (
            !window.confirm(
                `Remove ${salesperson.name} from the salesperson list?`,
            )
        ) {
            return;
        }

        router.delete(`/salespeople/${salesperson.id}`, {
            preserveScroll: true,
        });
    }

    return (
        <>
            <Head title={booking ? 'Edit booking' : 'New booking'} />
            <div className="mx-auto max-w-3xl space-y-6 p-4 md:p-8">
                <div>
                    <Link
                        href={booking ? `/bookings/${booking.id}` : '/bookings'}
                        className="text-sm text-muted-foreground underline-offset-4 hover:underline"
                    >
                        {booking ? 'Back to booking' : 'Back to bookings'}
                    </Link>
                    <h1 className="mt-2 text-2xl font-semibold">
                        {booking ? 'Edit booking' : 'New booking'}
                    </h1>
                    <p className="text-muted-foreground">
                        Enter the booking information below.
                    </p>
                </div>

                {salespeople.length === 0 && (
                    <div
                        role="alert"
                        className="rounded-md border border-amber-500/40 bg-amber-500/10 p-4 text-sm"
                    >
                        No salesperson options are configured yet. Add a name
                        below to enable booking entry.
                    </div>
                )}

                <Form
                    action={action}
                    method={method}
                    options={{ preserveScroll: true }}
                    className="grid gap-5 rounded-xl border bg-card p-5 md:grid-cols-2 md:p-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="customer_name">
                                    Customer name
                                </Label>
                                <Input
                                    id="customer_name"
                                    name="customer_name"
                                    defaultValue={booking?.customer_name ?? ''}
                                    required
                                />
                                <InputError message={errors.customer_name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="phone">Phone number</Label>
                                <Input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    defaultValue={booking?.phone ?? ''}
                                    required
                                />
                                <InputError message={errors.phone} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="starts_at">
                                    Booking date and time
                                </Label>
                                <Input
                                    id="starts_at"
                                    name="starts_at"
                                    type="datetime-local"
                                    defaultValue={formatDateTimeInput(
                                        booking?.starts_at,
                                    )}
                                    required
                                />
                                <InputError message={errors.starts_at} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="guest_count">
                                    Number of guests
                                </Label>
                                <Input
                                    id="guest_count"
                                    name="guest_count"
                                    type="number"
                                    min="1"
                                    max="500"
                                    defaultValue={booking?.guest_count ?? 1}
                                    required
                                />
                                <InputError message={errors.guest_count} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="package">Package</Label>
                                <Input
                                    id="package"
                                    name="package"
                                    defaultValue={booking?.package ?? ''}
                                    required
                                />
                                <InputError message={errors.package} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="payment_status">
                                    Payment / deposit status
                                </Label>
                                <select
                                    id="payment_status"
                                    name="payment_status"
                                    defaultValue={
                                        booking?.payment_status ?? 'not_paid'
                                    }
                                    required
                                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                >
                                    {paymentStatuses.map((status) => (
                                        <option
                                            key={status.value}
                                            value={status.value}
                                        >
                                            {status.label}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.payment_status} />
                            </div>

                            <div className="grid gap-3 md:col-span-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="salesperson_name">
                                        {booking ? 'Edited by' : 'Salesperson'}
                                    </Label>
                                    <select
                                        id="salesperson_name"
                                        name="salesperson_name"
                                        defaultValue={
                                            booking?.salesperson_name ?? ''
                                        }
                                        required
                                        disabled={salespeople.length === 0}
                                        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
                                    >
                                        <option value="" disabled>
                                            Choose a salesperson
                                        </option>
                                        {salespeople.map((salesperson) => (
                                            <option
                                                key={salesperson.id}
                                                value={salesperson.name}
                                            >
                                                {salesperson.name}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError
                                        message={errors.salesperson_name}
                                    />
                                </div>

                                <div className="flex gap-2">
                                    <Input
                                        aria-label="New salesperson name"
                                        value={newSalesperson.data.name}
                                        onChange={(event) =>
                                            newSalesperson.setData(
                                                'name',
                                                event.target.value,
                                            )
                                        }
                                        placeholder="New salesperson name"
                                        maxLength={255}
                                    />
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={addSalesperson}
                                        disabled={
                                            newSalesperson.processing ||
                                            newSalesperson.data.name.trim() ===
                                                ''
                                        }
                                    >
                                        Add
                                    </Button>
                                </div>
                                <InputError
                                    message={newSalesperson.errors.name}
                                />

                                {salespeople.length > 0 && (
                                    <ul className="divide-y rounded-md border">
                                        {salespeople.map((salesperson) => (
                                            <li
                                                key={salesperson.id}
                                                className="flex items-center justify-between px-3 py-2 text-sm"
                                            >
                                                <span>{salesperson.name}</span>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label={`Remove ${salesperson.name}`}
                                                    onClick={() =>
                                                        removeSalesperson(
                                                            salesperson,
                                                        )
                                                    }
                                                >
                                                    <X className="size-4" />
                                                </Button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            <div className="grid gap-2 md:col-span-2">
                                <Label htmlFor="notes">Notes</Label>
                                <textarea
                                    id="notes"
                                    name="notes"
                                    rows={4}
                                    defaultValue={booking?.notes ?? ''}
                                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                />
                                <InputError message={errors.notes} />
                            </div>

                            <div className="flex justify-end gap-3 md:col-span-2">
                                <Button asChild variant="outline">
                                    <Link
                                        href={
                                            booking
                                                ? `/bookings/${booking.id}`
                                                : '/bookings'
                                        }
                                    >
                                        Cancel
                                    </Link>
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={
                                        processing || salespeople.length === 0
                                    }
                                >
                                    {processing && <Spinner />}
                                    {booking
                                        ? 'Save changes'
                                        : 'Create booking'}
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}
