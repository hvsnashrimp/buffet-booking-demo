import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import BookingController from '@/actions/App/Http/Controllers/BookingController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index as bookingsIndex } from '@/routes/bookings';

type Booking = {
    id: number;
    customer_name: string;
    customer_category: 'government' | 'corporate' | 'personal';
    price_category:
        | 'early_bird'
        | 'normal'
        | 'walk_in'
        | 'entertainment'
        | 'seminar'
        | 'others'
        | null;
    phone: string;
    adult_count: number;
    children_count: number;
    infant_count: number;
    adult_price: string | null;
    children_price: string | null;
    infant_price: string | null;
    total_amount: string | null;
    buffet_date: string | null;
    payment_status: 'paid' | 'unpaid';
    deposit_status: 'paid' | 'unpaid';
    balance_status: 'paid' | 'unpaid';
    deposit_amount_received: string;
    balance_amount_received: string;
    receipt_number: string | null;
    salesperson: {
        id: number;
        name: string;
    };
};

type PageProps = {
    booking: Booking;
};

const categoryLabels: Record<Booking['customer_category'], string> = {
    government: 'Government',
    corporate: 'Corporate',
    personal: 'Personal',
};

const priceCategoryLabels: Record<
    Exclude<Booking['price_category'], null>,
    string
> = {
    early_bird: 'Early Bird',
    normal: 'Normal',
    walk_in: 'Walk-in',
    entertainment: 'Entertainment',
    seminar: 'Seminar',
    others: 'Others',
};

const formatRinggit = (amount: string | number) =>
    new Intl.NumberFormat('en-MY', {
        style: 'currency',
        currency: 'MYR',
    }).format(Number(amount));

export default function BookingDetails({ booking }: PageProps) {
    const storedAmountReceived =
        Number(booking.deposit_amount_received) +
        Number(booking.balance_amount_received);
    const [paymentStatus, setPaymentStatus] = useState(booking.payment_status);
    const [depositStatus, setDepositStatus] = useState(booking.deposit_status);
    const [balanceStatus, setBalanceStatus] = useState(booking.balance_status);
    const [depositAmountReceived, setDepositAmountReceived] = useState(
        booking.payment_status === 'paid'
            ? storedAmountReceived.toFixed(2)
            : booking.deposit_amount_received,
    );
    const [balanceAmountReceived, setBalanceAmountReceived] = useState(
        booking.payment_status === 'paid'
            ? '0.00'
            : booking.balance_amount_received,
    );
    const totalAmountReceived =
        Number(depositAmountReceived) + Number(balanceAmountReceived);
    const amountRemaining =
        booking.total_amount === null
            ? null
            : Math.max(0, Number(booking.total_amount) - totalAmountReceived);

    const updatePaymentStatus = (status: 'paid' | 'unpaid') => {
        setPaymentStatus(status);

        if (status === 'paid') {
            setDepositStatus('paid');
            setBalanceStatus('paid');
            setDepositAmountReceived(
                (
                    Number(depositAmountReceived) +
                    Number(balanceAmountReceived)
                ).toFixed(2),
            );
            setBalanceAmountReceived('0.00');
        } else {
            setDepositStatus('unpaid');
            setBalanceStatus('unpaid');
        }
    };

    return (
        <>
            <Head title={booking.customer_name} />

            <main className="space-y-6 p-4 md:p-8">
                <Link
                    href={bookingsIndex()}
                    className="inline-flex text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                    &larr; Back to bookings
                </Link>

                <section className="rounded-xl border bg-card p-6 shadow-sm">
                    <Heading
                        title={booking.customer_name}
                        description="Guest details"
                    />
                    <dl className="mt-6 grid gap-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                            <dt className="text-muted-foreground">Phone</dt>
                            <dd className="mt-1 font-medium">
                                {booking.phone}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">
                                Customer category
                            </dt>
                            <dd className="mt-1 font-medium">
                                {categoryLabels[booking.customer_category]}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Booked by</dt>
                            <dd className="mt-1 font-medium">
                                {booking.salesperson.name}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">
                                Number of guests
                            </dt>
                            <dd className="mt-1 font-medium">
                                {booking.adult_count} adults ·{' '}
                                {booking.children_count} children ·{' '}
                                {booking.infant_count} infants
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">
                                Buffet date
                            </dt>
                            <dd className="mt-1 font-medium">
                                {booking.buffet_date ?? 'Not set'}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">
                                Price category
                            </dt>
                            <dd className="mt-1 font-medium">
                                {booking.price_category
                                    ? priceCategoryLabels[
                                          booking.price_category
                                      ]
                                    : 'Not set'}
                            </dd>
                        </div>
                    </dl>
                </section>

                <section className="rounded-xl border bg-card p-6 shadow-sm">
                    <Heading
                        variant="small"
                        title="Payment details"
                        description="Record the payment status, amounts received, and receipt number."
                    />

                    <Form
                        {...BookingController.updatePaymentDetails.form(
                            booking.id,
                        )}
                        options={{ preserveScroll: true }}
                        className="mt-6 space-y-5"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="rounded-lg bg-muted/50 p-4">
                                    <p className="text-sm text-muted-foreground">
                                        Booking total
                                    </p>
                                    <p className="mt-1 text-xl font-semibold">
                                        {booking.total_amount === null
                                            ? 'Price not recorded'
                                            : formatRinggit(
                                                  booking.total_amount,
                                              )}
                                    </p>
                                    <p className="mt-2 text-sm text-muted-foreground">
                                        Received:{' '}
                                        {formatRinggit(totalAmountReceived)}
                                        {amountRemaining === null
                                            ? ''
                                            : ` · Remaining: ${formatRinggit(amountRemaining)}`}
                                    </p>
                                </div>
                                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                    <div className="grid gap-2">
                                        <Label htmlFor="receipt_number">
                                            Receipt no.
                                        </Label>
                                        <Input
                                            id="receipt_number"
                                            name="receipt_number"
                                            defaultValue={
                                                booking.receipt_number ?? ''
                                            }
                                            maxLength={100}
                                        />
                                        <InputError
                                            message={errors.receipt_number}
                                        />
                                    </div>

                                    <fieldset className="grid gap-3 lg:col-span-3">
                                        <legend className="text-sm font-medium">
                                            Payment status
                                        </legend>
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            <label
                                                htmlFor="payment_status_paid"
                                                className={`flex cursor-pointer items-center gap-3 rounded-md border p-3 ${
                                                    paymentStatus === 'paid'
                                                        ? 'border-primary bg-primary/5'
                                                        : ''
                                                }`}
                                            >
                                                <input
                                                    id="payment_status_paid"
                                                    type="radio"
                                                    name="payment_status"
                                                    value="paid"
                                                    checked={
                                                        paymentStatus === 'paid'
                                                    }
                                                    onChange={() =>
                                                        updatePaymentStatus(
                                                            'paid',
                                                        )
                                                    }
                                                    required
                                                    className="accent-primary"
                                                />
                                                <span>Paid</span>
                                            </label>
                                            <label
                                                htmlFor="payment_status_unpaid"
                                                className={`flex cursor-pointer items-center gap-3 rounded-md border p-3 ${
                                                    paymentStatus === 'unpaid'
                                                        ? 'border-primary bg-primary/5'
                                                        : ''
                                                }`}
                                            >
                                                <input
                                                    id="payment_status_unpaid"
                                                    type="radio"
                                                    name="payment_status"
                                                    value="unpaid"
                                                    checked={
                                                        paymentStatus ===
                                                        'unpaid'
                                                    }
                                                    onChange={() =>
                                                        updatePaymentStatus(
                                                            'unpaid',
                                                        )
                                                    }
                                                    required
                                                    className="accent-primary"
                                                />
                                                <span>Unpaid</span>
                                            </label>
                                        </div>
                                        <InputError
                                            message={errors.payment_status}
                                        />
                                    </fieldset>

                                    {paymentStatus === 'unpaid' ? (
                                        <>
                                            <div className="grid gap-2">
                                                <Label htmlFor="deposit_status">
                                                    Deposit status
                                                </Label>
                                                <select
                                                    id="deposit_status"
                                                    name="deposit_status"
                                                    value={depositStatus}
                                                    onChange={(event) => {
                                                        const status =
                                                            event.target.value;
                                                        if (
                                                            status === 'paid' ||
                                                            status === 'unpaid'
                                                        ) {
                                                            setDepositStatus(
                                                                status,
                                                            );
                                                        }
                                                    }}
                                                    required
                                                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs"
                                                >
                                                    <option value="unpaid">
                                                        Unpaid
                                                    </option>
                                                    <option value="paid">
                                                        Paid
                                                    </option>
                                                </select>
                                                <InputError
                                                    message={
                                                        errors.deposit_status
                                                    }
                                                />
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="balance_status">
                                                    Balance status
                                                </Label>
                                                <select
                                                    id="balance_status"
                                                    name="balance_status"
                                                    value={balanceStatus}
                                                    onChange={(event) => {
                                                        const status =
                                                            event.target.value;
                                                        if (
                                                            status === 'paid' ||
                                                            status === 'unpaid'
                                                        ) {
                                                            setBalanceStatus(
                                                                status,
                                                            );
                                                        }
                                                    }}
                                                    required
                                                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs"
                                                >
                                                    <option value="unpaid">
                                                        Unpaid
                                                    </option>
                                                    <option value="paid">
                                                        Paid
                                                    </option>
                                                </select>
                                                <InputError
                                                    message={
                                                        errors.balance_status
                                                    }
                                                />
                                            </div>
                                        </>
                                    ) : (
                                        <div className="grid gap-2 lg:col-span-3">
                                            <Label htmlFor="deposit_amount_received">
                                                Full amount paid
                                            </Label>
                                            <Input
                                                id="deposit_amount_received"
                                                name="deposit_amount_received"
                                                type="number"
                                                min={0}
                                                max="99999999999999.99"
                                                step="0.01"
                                                value={depositAmountReceived}
                                                onChange={(event) =>
                                                    setDepositAmountReceived(
                                                        event.target.value,
                                                    )
                                                }
                                                required
                                            />
                                            <InputError
                                                message={
                                                    errors.deposit_amount_received
                                                }
                                            />
                                            <p className="text-xs text-muted-foreground">
                                                Enter the amount paid. It must
                                                match the booking total.
                                            </p>
                                        </div>
                                    )}

                                    {paymentStatus === 'unpaid' && (
                                        <>
                                            <div className="grid gap-2">
                                                <Label htmlFor="deposit_amount_received">
                                                    Deposit received
                                                </Label>
                                                <Input
                                                    id="deposit_amount_received"
                                                    name="deposit_amount_received"
                                                    type="number"
                                                    min={0}
                                                    max="99999999999999.99"
                                                    step="0.01"
                                                    value={depositAmountReceived}
                                                    onChange={(event) =>
                                                        setDepositAmountReceived(
                                                            event.target.value,
                                                        )
                                                    }
                                                    required
                                                />
                                                <InputError
                                                    message={
                                                        errors.deposit_amount_received
                                                    }
                                                />
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="balance_amount_received">
                                                    Balance received
                                                </Label>
                                                <Input
                                                    id="balance_amount_received"
                                                    name="balance_amount_received"
                                                    type="number"
                                                    min={0}
                                                    max="99999999999999.99"
                                                    step="0.01"
                                                    value={balanceAmountReceived}
                                                    onChange={(event) =>
                                                        setBalanceAmountReceived(
                                                            event.target.value,
                                                        )
                                                    }
                                                    required
                                                />
                                                <InputError
                                                    message={
                                                        errors.balance_amount_received
                                                    }
                                                />
                                            </div>
                                        </>
                                    )}
                                </div>

                                <Button disabled={processing}>
                                    Save payment details
                                </Button>
                            </>
                        )}
                    </Form>
                </section>

                <section className="rounded-xl border bg-card p-6 shadow-sm">
                    <Heading variant="small" title="Booking summary" />
                    <dl className="mt-5 grid gap-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                            <dt className="text-muted-foreground">
                                Adult price
                            </dt>
                            <dd className="mt-1 font-medium">
                                {booking.adult_price === null
                                    ? 'Not set'
                                    : formatRinggit(booking.adult_price)}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">
                                Children price
                            </dt>
                            <dd className="mt-1 font-medium">
                                {booking.children_price === null
                                    ? 'Not set'
                                    : formatRinggit(booking.children_price)}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">
                                Infant price
                            </dt>
                            <dd className="mt-1 font-medium">
                                {booking.infant_price === null
                                    ? 'Not set'
                                    : formatRinggit(booking.infant_price)}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">
                                Total booking value
                            </dt>
                            <dd className="mt-1 font-semibold">
                                {booking.total_amount === null
                                    ? 'Price not recorded'
                                    : formatRinggit(booking.total_amount)}
                            </dd>
                        </div>
                    </dl>
                </section>
            </main>
        </>
    );
}

BookingDetails.layout = {
    breadcrumbs: [
        {
            title: 'Bookings',
            href: bookingsIndex(),
        },
        {
            title: 'Booking details',
        },
    ],
};
