import { Form, Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import BookingController from '@/actions/App/Http/Controllers/BookingController';
import SalespersonController from '@/actions/App/Http/Controllers/SalespersonController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    index as bookingsIndex,
    show as bookingsShow,
} from '@/routes/bookings';

type Salesperson = {
    id: number;
    name: string;
};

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
    salesperson: Salesperson;
};

type FixedPriceCategory = 'early_bird' | 'normal' | 'walk_in';

type PriceRate = {
    adult_price: string | null;
    children_price: string | null;
};

type PageProps = {
    bookings: Booking[];
    salespeople: Salesperson[];
    totalAmount: string;
    pricedBookingCount: number;
    priceRates: Partial<Record<FixedPriceCategory, PriceRate>>;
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

export default function Bookings({
    bookings,
    salespeople,
    totalAmount,
    pricedBookingCount,
    priceRates,
}: PageProps) {
    const newSalespersonForm = useForm({ name: '' });
    const [priceCategory, setPriceCategory] = useState('');
    const [adultPrice, setAdultPrice] = useState('');
    const [childrenPrice, setChildrenPrice] = useState('');
    const [infantPrice, setInfantPrice] = useState('');
    const [adultCount, setAdultCount] = useState('0');
    const [childrenCount, setChildrenCount] = useState('0');
    const [infantCount, setInfantCount] = useState('0');
    const [paymentStatus, setPaymentStatus] = useState<'paid' | 'unpaid'>(
        'unpaid',
    );
    const [depositStatus, setDepositStatus] = useState<'paid' | 'unpaid'>(
        'unpaid',
    );
    const [balanceStatus, setBalanceStatus] = useState<'paid' | 'unpaid'>(
        'unpaid',
    );
    const [depositAmountReceived, setDepositAmountReceived] = useState('0.00');
    const [balanceAmountReceived, setBalanceAmountReceived] = useState('0.00');

    const calculatedTotalAmount =
        adultPrice !== '' && childrenPrice !== '' && infantPrice !== ''
            ? Number(adultCount) * Number(adultPrice) +
              Number(childrenCount) * Number(childrenPrice) +
              Number(infantCount) * Number(infantPrice)
            : null;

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

    const updatePriceCategory = (category: string) => {
        setPriceCategory(category);

        if (
            category === 'early_bird' ||
            category === 'normal' ||
            category === 'walk_in'
        ) {
            const rate = priceRates[category];
            setAdultPrice(rate?.adult_price ?? '');
            setChildrenPrice(rate?.children_price ?? '');
            return;
        }

        setAdultPrice('');
        setChildrenPrice('');
    };

    return (
        <>
            <Head title="Bookings" />

            <main className="grid gap-8 p-4 md:p-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.35fr)] lg:items-start">
                <div className="space-y-8">
                    <section className="rounded-xl border p-6">
                        <Heading variant="small" title="Add a booking" />
                        <Form
                            {...BookingController.store.form()}
                            options={{ preserveScroll: true }}
                            resetOnSuccess={[
                                'customer_name',
                                'phone',
                                'receipt_number',
                            ]}
                            onSuccess={() => {
                                setPaymentStatus('unpaid');
                                setDepositStatus('unpaid');
                                setBalanceStatus('unpaid');
                                setDepositAmountReceived('0.00');
                                setBalanceAmountReceived('0.00');
                            }}
                            className="mt-6 grid gap-5 md:grid-cols-2"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <fieldset className="grid gap-4 rounded-lg border p-4 md:col-span-2">
                                        <legend className="px-1 text-sm font-medium">
                                            Salesperson
                                        </legend>
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            <div className="grid gap-2">
                                                <Label htmlFor="salesperson_id">
                                                    Select salesperson
                                                </Label>
                                                <select
                                                    id="salesperson_id"
                                                    name="salesperson_id"
                                                    required
                                                    defaultValue=""
                                                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs"
                                                >
                                                    <option value="" disabled>
                                                        Select a salesperson
                                                    </option>
                                                    {salespeople.map(
                                                        (salesperson) => (
                                                            <option
                                                                key={
                                                                    salesperson.id
                                                                }
                                                                value={
                                                                    salesperson.id
                                                                }
                                                            >
                                                                {
                                                                    salesperson.name
                                                                }
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                                <InputError
                                                    message={
                                                        errors.salesperson_id
                                                    }
                                                />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="new_salesperson_name">
                                                    Add salesperson
                                                </Label>
                                                <div className="flex gap-2">
                                                    <Input
                                                        id="new_salesperson_name"
                                                        value={
                                                            newSalespersonForm
                                                                .data.name
                                                        }
                                                        onChange={(event) =>
                                                            newSalespersonForm.setData(
                                                                'name',
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        maxLength={255}
                                                        placeholder="New salesperson name"
                                                        aria-label="New salesperson name"
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        disabled={
                                                            newSalespersonForm.processing ||
                                                            !newSalespersonForm.data.name.trim()
                                                        }
                                                        onClick={() =>
                                                            newSalespersonForm.post(
                                                                SalespersonController.store()
                                                                    .url,
                                                                {
                                                                    preserveScroll: true,
                                                                    onSuccess:
                                                                        () =>
                                                                            newSalespersonForm.reset(),
                                                                },
                                                            )
                                                        }
                                                    >
                                                        Add
                                                    </Button>
                                                </div>
                                                <InputError
                                                    message={
                                                        newSalespersonForm
                                                            .errors.name
                                                    }
                                                />
                                            </div>
                                        </div>
                                        {salespeople.length === 0 && (
                                            <p className="text-sm text-muted-foreground">
                                                Add a salesperson to continue.
                                            </p>
                                        )}
                                    </fieldset>

                                    <fieldset className="grid gap-5 rounded-lg border p-4 md:col-span-2 md:grid-cols-2">
                                        <legend className="px-1 text-sm font-medium">
                                            Customer details
                                        </legend>
                                        <div className="grid gap-5 md:col-span-2 md:grid-cols-2">
                                            <div className="grid gap-2">
                                                <Label htmlFor="customer_name">
                                                    Company / Guest Name
                                                </Label>
                                                <Input
                                                    id="customer_name"
                                                    name="customer_name"
                                                    required
                                                    maxLength={255}
                                                    autoComplete="organization"
                                                />
                                                <InputError
                                                    message={
                                                        errors.customer_name
                                                    }
                                                />
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="customer_category">
                                                    Customer category
                                                </Label>
                                                <select
                                                    id="customer_category"
                                                    name="customer_category"
                                                    required
                                                    defaultValue=""
                                                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs"
                                                >
                                                    <option value="" disabled>
                                                        Select a category
                                                    </option>
                                                    <option value="government">
                                                        Government
                                                    </option>
                                                    <option value="corporate">
                                                        Corporate
                                                    </option>
                                                    <option value="personal">
                                                        Personal
                                                    </option>
                                                </select>
                                                <InputError
                                                    message={
                                                        errors.customer_category
                                                    }
                                                />
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="phone">
                                                    Tel No.
                                                </Label>
                                                <Input
                                                    id="phone"
                                                    name="phone"
                                                    type="tel"
                                                    required
                                                    maxLength={50}
                                                    autoComplete="tel"
                                                />
                                                <InputError
                                                    message={errors.phone}
                                                />
                                            </div>
                                        </div>

                                        <fieldset className="grid gap-3 rounded-lg border p-4 md:col-span-2">
                                            <legend className="text-sm font-medium">
                                                Pax
                                            </legend>
                                            <div className="grid gap-4 sm:grid-cols-3">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="adult_count">
                                                        Adults
                                                    </Label>
                                                    <Input
                                                        id="adult_count"
                                                        name="adult_count"
                                                        type="number"
                                                        min={0}
                                                        max={65535}
                                                        step={1}
                                                        value={adultCount}
                                                        onChange={(event) =>
                                                            setAdultCount(
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        required
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="children_count">
                                                        Children
                                                    </Label>
                                                    <Input
                                                        id="children_count"
                                                        name="children_count"
                                                        type="number"
                                                        min={0}
                                                        max={65535}
                                                        step={1}
                                                        value={childrenCount}
                                                        onChange={(event) =>
                                                            setChildrenCount(
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        required
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="infant_count">
                                                        Infants
                                                    </Label>
                                                    <Input
                                                        id="infant_count"
                                                        name="infant_count"
                                                        type="number"
                                                        min={0}
                                                        max={65535}
                                                        step={1}
                                                        value={infantCount}
                                                        onChange={(event) =>
                                                            setInfantCount(
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        required
                                                    />
                                                </div>
                                            </div>
                                            <InputError
                                                message={errors.adult_count}
                                            />
                                            <InputError
                                                message={errors.children_count}
                                            />
                                            <InputError
                                                message={errors.infant_count}
                                            />
                                        </fieldset>

                                        <div className="grid gap-2">
                                            <Label htmlFor="price_category">
                                                Price category
                                            </Label>
                                            <select
                                                id="price_category"
                                                name="price_category"
                                                required
                                                value={priceCategory}
                                                onChange={(event) =>
                                                    updatePriceCategory(
                                                        event.target.value,
                                                    )
                                                }
                                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs"
                                            >
                                                <option value="" disabled>
                                                    Select a price category
                                                </option>
                                                {Object.entries(
                                                    priceCategoryLabels,
                                                ).map(([value, label]) => (
                                                    <option
                                                        key={value}
                                                        value={value}
                                                    >
                                                        {label}
                                                    </option>
                                                ))}
                                            </select>
                                            <InputError
                                                message={errors.price_category}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="buffet_date">
                                                Buffet date
                                            </Label>
                                            <Input
                                                id="buffet_date"
                                                name="buffet_date"
                                                type="date"
                                                required
                                            />
                                            <InputError
                                                message={errors.buffet_date}
                                            />
                                        </div>

                                        <fieldset className="grid gap-3 rounded-lg border p-4 md:col-span-2">
                                            <legend className="text-sm font-medium">
                                                Price (RM)
                                            </legend>
                                            <div className="grid gap-4 sm:grid-cols-3">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="adult_price">
                                                        Adult price
                                                    </Label>
                                                    <Input
                                                        id="adult_price"
                                                        name="adult_price"
                                                        type="number"
                                                        min={0}
                                                        max={99999999.99}
                                                        step="0.01"
                                                        placeholder="0.00"
                                                        value={adultPrice}
                                                        onChange={(event) =>
                                                            setAdultPrice(
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        required
                                                    />
                                                    <InputError
                                                        message={
                                                            errors.adult_price
                                                        }
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="children_price">
                                                        Children price
                                                    </Label>
                                                    <Input
                                                        id="children_price"
                                                        name="children_price"
                                                        type="number"
                                                        min={0}
                                                        max={99999999.99}
                                                        step="0.01"
                                                        placeholder="0.00"
                                                        value={childrenPrice}
                                                        onChange={(event) =>
                                                            setChildrenPrice(
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        required
                                                    />
                                                    <InputError
                                                        message={
                                                            errors.children_price
                                                        }
                                                    />
                                                </div>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="infant_price">
                                                        Infant price
                                                    </Label>
                                                    <Input
                                                        id="infant_price"
                                                        name="infant_price"
                                                        type="number"
                                                        min={0}
                                                        max={99999999.99}
                                                        step="0.01"
                                                        placeholder="0.00"
                                                        value={infantPrice}
                                                        onChange={(event) =>
                                                            setInfantPrice(
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        required
                                                    />
                                                    <InputError
                                                        message={
                                                            errors.infant_price
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        </fieldset>

                                        <div className="rounded-lg bg-muted/50 p-4 md:col-span-2">
                                            <p className="text-sm text-muted-foreground">
                                                Booking total
                                            </p>
                                            <p className="mt-1 text-xl font-semibold">
                                                {calculatedTotalAmount === null
                                                    ? 'Enter all guest counts and prices'
                                                    : formatRinggit(
                                                          calculatedTotalAmount,
                                                      )}
                                            </p>
                                        </div>
                                    </fieldset>

                                    <fieldset className="grid gap-4 rounded-lg border p-4 md:col-span-2 md:grid-cols-2">
                                        <legend className="px-1 text-sm font-medium">
                                            Payment details
                                        </legend>
                                        <div className="grid gap-2">
                                            <Label htmlFor="receipt_number">
                                                Receipt no.
                                            </Label>
                                            <Input
                                                id="receipt_number"
                                                name="receipt_number"
                                                maxLength={100}
                                            />
                                            <InputError
                                                message={errors.receipt_number}
                                            />
                                        </div>
                                        <fieldset className="grid gap-3 md:col-span-2">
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
                                                            paymentStatus ===
                                                            'paid'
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
                                                        paymentStatus ===
                                                        'unpaid'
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
                                                                event.target
                                                                    .value;
                                                            if (
                                                                status ===
                                                                    'paid' ||
                                                                status ===
                                                                    'unpaid'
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
                                                                event.target
                                                                    .value;
                                                            if (
                                                                status ===
                                                                    'paid' ||
                                                                status ===
                                                                    'unpaid'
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
                                            <div className="grid gap-2 md:col-span-2">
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
                                                    Enter the amount paid. It
                                                    must match the booking
                                                    total.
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
                                                                event.target
                                                                    .value,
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
                                                                event.target
                                                                    .value,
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
                                    </fieldset>

                                    <div className="flex items-end">
                                        <Button disabled={processing}>
                                            Submit Booking
                                        </Button>
                                    </div>
                                </>
                            )}
                        </Form>
                    </section>
                </div>

                <div className="space-y-8">
                    <section className="rounded-xl border bg-card p-5 shadow-sm">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Total booking value
                                </p>
                                <p className="mt-1 text-2xl font-semibold">
                                    {formatRinggit(totalAmount)}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    From {pricedBookingCount} booking
                                    {pricedBookingCount === 1 ? '' : 's'} with
                                    prices entered
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Bookings
                                </p>
                                <p className="mt-1 text-2xl font-semibold">
                                    {bookings.length}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Recorded bookings
                                </p>
                            </div>
                        </div>
                    </section>

                    <section className="space-y-4">
                        <Heading
                            variant="small"
                            title="Bookings"
                            description={`${bookings.length} recorded`}
                        />

                        {bookings.length === 0 ? (
                            <p className="rounded-xl border p-6 text-sm text-muted-foreground">
                                No bookings have been added yet.
                            </p>
                        ) : (
                            <div className="grid gap-4">
                                {bookings.map((booking, index) => (
                                    <Link
                                        key={booking.id}
                                        href={bookingsShow(booking.id)}
                                        className="block rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                    >
                                        <article className="space-y-4 rounded-xl border bg-card p-5 shadow-sm transition-colors hover:border-primary">
                                            <header className="flex items-start justify-between gap-4">
                                                <div>
                                                    <h3 className="font-semibold">
                                                        {index + 1}.{' '}
                                                        {booking.customer_name}
                                                    </h3>
                                                    <p className="mt-1 text-sm text-muted-foreground">
                                                        {
                                                            categoryLabels[
                                                                booking
                                                                    .customer_category
                                                            ]
                                                        }{' '}
                                                        ·{' '}
                                                        {
                                                            booking.salesperson
                                                                .name
                                                        }
                                                    </p>
                                                </div>
                                                <time
                                                    dateTime={
                                                        booking.buffet_date ??
                                                        undefined
                                                    }
                                                    className="shrink-0 text-sm font-medium"
                                                >
                                                    Buffet:{' '}
                                                    {booking.buffet_date ??
                                                        'Not set'}
                                                </time>
                                            </header>
                                            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                                                <p className="text-sm text-muted-foreground">
                                                    {booking.adult_count} adults
                                                    · {booking.children_count}{' '}
                                                    children ·{' '}
                                                    {booking.infant_count}{' '}
                                                    infants
                                                </p>
                                                <p className="text-sm font-semibold">
                                                    {booking.total_amount ===
                                                    null
                                                        ? 'Price not entered'
                                                        : formatRinggit(
                                                              booking.total_amount,
                                                          )}
                                                </p>
                                                <div className="flex flex-wrap gap-2 text-xs">
                                                    <span className="rounded-full border px-2.5 py-1">
                                                        {booking.payment_status ===
                                                        'paid'
                                                            ? 'Paid in full'
                                                            : 'Unpaid'}
                                                    </span>
                                                    {booking.payment_status ===
                                                        'unpaid' && (
                                                        <>
                                                            <span className="rounded-full border px-2.5 py-1">
                                                                Deposit:{' '}
                                                                {
                                                                    booking.deposit_status
                                                                }
                                                            </span>
                                                            <span className="rounded-full border px-2.5 py-1">
                                                                Balance:{' '}
                                                                {
                                                                    booking.balance_status
                                                                }
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </article>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </>
    );
}

Bookings.layout = {
    breadcrumbs: [
        {
            title: 'Bookings',
            href: bookingsIndex(),
        },
    ],
};
