import { Form, Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Printer } from 'lucide-react';
import BookingController from '@/actions/App/Http/Controllers/BookingController';
import SalespersonController from '@/actions/App/Http/Controllers/SalespersonController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index as bookingsIndex } from '@/routes/bookings';

type Salesperson = {
    id: number;
    name: string;
};

type BookingEditor = {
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
    table_number: string | null;
    payment_status: 'paid' | 'unpaid';
    deposit_amount_received: string;
    balance_amount_received: string;
    receipt_number: string | null;
    voucher_number: string | null;
    remarks: string | null;
    edited_by: BookingEditor | null;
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

function capitalizeNameParts(name: string): string {
    return name.replace(
        /(^|[^\p{L}])(\p{L})/gu,
        (_match, separator: string, letter: string) =>
            `${separator}${letter.toUpperCase()}`,
    );
}

function formatBuffetDate(date: string | null): string {
    if (date === null) {
        return 'Not set';
    }

    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
    }).format(new Date(`${date}T00:00:00`));
}

function getOutstandingBalanceInCents(booking: Booking): number | null {
    if (booking.total_amount === null) {
        return null;
    }

    return Math.max(
        0,
        Math.round(Number(booking.total_amount) * 100) -
            Math.round(Number(booking.deposit_amount_received) * 100) -
            Math.round(Number(booking.balance_amount_received) * 100),
    );
}

function getDisplayedPaymentStatus(
    booking: Booking,
): Booking['payment_status'] {
    const outstandingBalanceInCents = getOutstandingBalanceInCents(booking);

    if (outstandingBalanceInCents === null) {
        return booking.payment_status;
    }

    return outstandingBalanceInCents === 0 ? 'paid' : 'unpaid';
}

function formatOutstandingBalance(booking: Booking): string {
    const outstandingBalanceInCents = getOutstandingBalanceInCents(booking);

    return outstandingBalanceInCents === null
        ? 'Price not recorded'
        : formatRinggit(outstandingBalanceInCents / 100);
}

const selectClassName =
    'h-9 w-full rounded-md border border-input bg-control px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/35';

export default function Bookings({
    bookings,
    salespeople,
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
    const [paymentStatus, setPaymentStatus] = useState<'paid' | 'unpaid' | ''>(
        '',
    );
    const [depositAmountReceived, setDepositAmountReceived] = useState('0.00');
    const [balanceAmountReceived, setBalanceAmountReceived] = useState('0.00');
    const [salespersonId, setSalespersonId] = useState('');
    const [guestNameSearch, setGuestNameSearch] = useState('');
    const [buffetDateFilter, setBuffetDateFilter] = useState('');
    const [paymentStatusFilter, setPaymentStatusFilter] = useState<
        Booking['payment_status'] | ''
    >('');
    const [currentBookingPage, setCurrentBookingPage] = useState(1);
    const [selectedBookingId, setSelectedBookingId] = useState<number | null>(
        null,
    );
    const [isEditingSelectedBooking, setIsEditingSelectedBooking] =
        useState(false);
    const [bookingPendingDeletion, setBookingPendingDeletion] =
        useState<Booking | null>(null);

    const calculatedTotalAmount =
        adultPrice !== '' && childrenPrice !== '' && infantPrice !== ''
            ? Number(adultCount) * Number(adultPrice) +
              Number(childrenCount) * Number(childrenPrice) +
              Number(infantCount) * Number(infantPrice)
            : null;
    const selectedBooking =
        bookings.find((booking) => booking.id === selectedBookingId) ?? null;
    const normalizedGuestNameSearch = guestNameSearch.trim().toLowerCase();
    const filteredBookings = bookings.filter((booking) => {
        const matchesGuestName = booking.customer_name
            .toLowerCase()
            .includes(normalizedGuestNameSearch);
        const matchesBuffetDate =
            buffetDateFilter === '' || booking.buffet_date === buffetDateFilter;
        const matchesPaymentStatus =
            paymentStatusFilter === '' ||
            getDisplayedPaymentStatus(booking) === paymentStatusFilter;

        return matchesGuestName && matchesBuffetDate && matchesPaymentStatus;
    });
    const printableBookings = bookings.filter(
        (booking) => booking.buffet_date === buffetDateFilter,
    );
    const printableGuestCount = printableBookings.reduce(
        (total, booking) =>
            total +
            booking.adult_count +
            booking.children_count +
            booking.infant_count,
        0,
    );
    const bookingsPerPage = 10;
    const totalBookingPages = Math.ceil(
        filteredBookings.length / bookingsPerPage,
    );
    const firstBookingIndex = (currentBookingPage - 1) * bookingsPerPage;
    const paginatedBookings = filteredBookings.slice(
        firstBookingIndex,
        firstBookingIndex + bookingsPerPage,
    );

    const resetBookingFormState = () => {
        setPriceCategory('');
        setAdultPrice('');
        setChildrenPrice('');
        setInfantPrice('');
        setAdultCount('0');
        setChildrenCount('0');
        setInfantCount('0');
        setPaymentStatus('');
        setDepositAmountReceived('0.00');
        setBalanceAmountReceived('0.00');
        setSalespersonId('');
    };

    const cancelSelectedBookingEdit = () => {
        setIsEditingSelectedBooking(false);
        resetBookingFormState();
    };

    const selectBooking = (booking: Booking) => {
        if (isEditingSelectedBooking) {
            cancelSelectedBookingEdit();
        }

        setSelectedBookingId(
            selectedBookingId === booking.id ? null : booking.id,
        );
        setIsEditingSelectedBooking(false);
    };

    const startSelectedBookingEdit = () => {
        if (selectedBooking === null) {
            return;
        }

        setPriceCategory(selectedBooking.price_category ?? '');
        setAdultPrice(selectedBooking.adult_price ?? '');
        setChildrenPrice(selectedBooking.children_price ?? '');
        setInfantPrice(selectedBooking.infant_price ?? '');
        setAdultCount(String(selectedBooking.adult_count));
        setChildrenCount(String(selectedBooking.children_count));
        setInfantCount(String(selectedBooking.infant_count));
        setPaymentStatus(selectedBooking.payment_status);
        setDepositAmountReceived(selectedBooking.deposit_amount_received);
        setBalanceAmountReceived(selectedBooking.balance_amount_received);
        setSalespersonId(String(selectedBooking.salesperson.id));
        setIsEditingSelectedBooking(true);
    };

    const _bookingBeingEdited = isEditingSelectedBooking
        ? selectedBooking
        : null;

    const updatePaymentStatus = (status: 'paid' | 'unpaid') => {
        setPaymentStatus(status);

        if (status === 'paid') {
            setDepositAmountReceived(
                (
                    Number(depositAmountReceived) +
                    Number(balanceAmountReceived)
                ).toFixed(2),
            );
            setBalanceAmountReceived('0.00');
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

            <main className="booking-screen grid gap-8 p-4 md:p-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.35fr)] lg:items-start">
                <div className="space-y-8">
                    <section className="rounded-xl border bg-card p-6 shadow-sm">
                        <Heading variant="small" title="Salesperson" />
                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="selected_salesperson_id">
                                    Select salesperson
                                </Label>
                                <select
                                    id="selected_salesperson_id"
                                    value={salespersonId}
                                    onChange={(event) =>
                                        setSalespersonId(event.target.value)
                                    }
                                    required
                                    className="h-9 w-full rounded-md border border-input bg-control px-3 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/35"
                                >
                                    <option value="" disabled>
                                        Select a salesperson
                                    </option>
                                    {salespeople.map((salesperson) => (
                                        <option
                                            key={salesperson.id}
                                            value={salesperson.id}
                                        >
                                            {salesperson.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="new_salesperson_name">
                                    Add salesperson
                                </Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="new_salesperson_name"
                                        value={newSalespersonForm.data.name}
                                        onChange={(event) =>
                                            newSalespersonForm.setData(
                                                'name',
                                                event.target.value,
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
                                                    onSuccess: () =>
                                                        newSalespersonForm.reset(),
                                                },
                                            )
                                        }
                                    >
                                        Add
                                    </Button>
                                </div>
                                <InputError
                                    message={newSalespersonForm.errors.name}
                                />
                            </div>
                        </div>
                        {salespeople.length === 0 && (
                            <p className="mt-3 text-sm text-muted-foreground">
                                Add a salesperson to continue.
                            </p>
                        )}
                    </section>

                    <section className="rounded-xl border bg-card p-6 shadow-sm">
                        <Heading variant="small" title="Add a booking" />
                        <Form
                            {...BookingController.store.form()}
                            options={{ preserveScroll: true }}
                            resetOnSuccess={[
                                'customer_name',
                                'phone',
                                'receipt_number',
                                'voucher_number',
                                'remarks',
                            ]}
                            onSuccess={() => {
                                setPaymentStatus('');
                                setDepositAmountReceived('0.00');
                                setBalanceAmountReceived('0.00');
                            }}
                            className="mt-6 grid gap-5 md:grid-cols-2"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <input
                                        type="hidden"
                                        name="salesperson_id"
                                        value={salespersonId}
                                    />

                                    <section className="grid gap-5 md:col-span-2 md:grid-cols-2">
                                        <div className="border-b pb-3 md:col-span-2">
                                            <h3 className="text-base font-semibold">
                                                Customer details
                                            </h3>
                                        </div>
                                        <div className="grid w-full min-w-0 gap-5 md:col-span-2 md:grid-cols-2">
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
                                                    onBlur={(event) => {
                                                        event.currentTarget.value =
                                                            capitalizeNameParts(
                                                                event
                                                                    .currentTarget
                                                                    .value,
                                                            );
                                                    }}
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
                                                    className="h-9 w-full rounded-md border border-input bg-control px-3 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/35"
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
                                        </div>

                                        <div className="grid w-full min-w-0 gap-3 md:col-span-2">
                                            <div className="flex items-center gap-3">
                                                <h4 className="text-sm font-medium">
                                                    Pax
                                                </h4>
                                                <div
                                                    aria-hidden="true"
                                                    className="h-px flex-1 bg-border"
                                                />
                                            </div>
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
                                        </div>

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
                                                className="h-9 w-full rounded-md border border-input bg-control px-3 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/35"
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
                                            <Label htmlFor="table_number">
                                                Table No.
                                            </Label>
                                            <Input
                                                id="table_number"
                                                name="table_number"
                                                maxLength={100}
                                            />
                                            <InputError
                                                message={errors.table_number}
                                            />
                                        </div>

                                        <div className="grid w-full min-w-0 gap-3 md:col-span-2">
                                            <div className="flex items-center gap-3">
                                                <h4 className="text-sm font-medium">
                                                    Price (RM)
                                                </h4>
                                                <div
                                                    aria-hidden="true"
                                                    className="h-px flex-1 bg-border"
                                                />
                                            </div>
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
                                        </div>

                                        <div className="grid gap-2 md:col-span-2">
                                            <Label htmlFor="remarks">
                                                Remarks
                                            </Label>
                                            <textarea
                                                id="remarks"
                                                name="remarks"
                                                rows={4}
                                                maxLength={5000}
                                                className="w-full rounded-md border border-input bg-control px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/35"
                                                placeholder="Optional notes"
                                            />
                                            <InputError
                                                message={errors.remarks}
                                            />
                                        </div>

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
                                    </section>

                                    <section className="grid gap-4 md:col-span-2 md:grid-cols-2">
                                        <div className="border-b pb-3 md:col-span-2">
                                            <h3 className="text-base font-semibold">
                                                Payment details
                                            </h3>
                                        </div>
                                        <fieldset className="grid gap-3 md:col-span-2">
                                            <legend className="text-sm font-medium">
                                                Payment status
                                            </legend>
                                            <div className="flex flex-wrap gap-x-12 gap-y-3 text-sm">
                                                <label
                                                    htmlFor="payment_status_paid"
                                                    className="inline-flex cursor-pointer items-center gap-2"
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
                                                    className="inline-flex cursor-pointer items-center gap-2"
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
                                        {paymentStatus === 'paid' && (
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
                                                    value={
                                                        depositAmountReceived
                                                    }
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
                                                    Enter the amount paid.
                                                </p>
                                            </div>
                                        )}

                                        {paymentStatus === 'unpaid' && (
                                            <>
                                                <div className="grid gap-2">
                                                    <Label htmlFor="deposit_amount_received">
                                                        Deposit
                                                    </Label>
                                                    <Input
                                                        id="deposit_amount_received"
                                                        name="deposit_amount_received"
                                                        type="number"
                                                        min={0}
                                                        max="99999999999999.99"
                                                        step="0.01"
                                                        value={
                                                            depositAmountReceived
                                                        }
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
                                                        Balance
                                                    </Label>
                                                    <Input
                                                        id="balance_amount_received"
                                                        name="balance_amount_received"
                                                        type="number"
                                                        min={0}
                                                        max="99999999999999.99"
                                                        step="0.01"
                                                        value={
                                                            balanceAmountReceived
                                                        }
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
                                        <div className="grid gap-2">
                                            <Label htmlFor="receipt_number">
                                                Receipt No.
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
                                        <div className="grid gap-2">
                                            <Label htmlFor="voucher_number">
                                                Voucher No.
                                            </Label>
                                            <Input
                                                id="voucher_number"
                                                name="voucher_number"
                                                maxLength={100}
                                            />
                                            <InputError
                                                message={errors.voucher_number}
                                            />
                                        </div>
                                    </section>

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
                    <Dialog
                        open={
                            selectedBooking !== null && isEditingSelectedBooking
                        }
                        onOpenChange={(open) => {
                            if (!open && isEditingSelectedBooking) {
                                setIsEditingSelectedBooking(false);
                            }
                        }}
                    >
                        {selectedBooking !== null &&
                            isEditingSelectedBooking && (
                                <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
                                    <DialogHeader className="pr-8 text-left">
                                        <DialogTitle>Edit booking</DialogTitle>
                                        <DialogDescription>
                                            {selectedBooking.customer_name}
                                        </DialogDescription>
                                    </DialogHeader>
                                    <Form
                                        {...BookingController.update.form(
                                            selectedBooking.id,
                                        )}
                                        options={{ preserveScroll: true }}
                                        onSuccess={() => {
                                            setIsEditingSelectedBooking(false);
                                        }}
                                        className="space-y-5"
                                    >
                                        {({ processing, errors }) => (
                                            <>
                                                <section className="space-y-4">
                                                    <h3 className="text-sm font-semibold">
                                                        Customer and booking
                                                        details
                                                    </h3>
                                                    <div className="grid gap-4 sm:grid-cols-2">
                                                        <div className="grid gap-2">
                                                            <Label htmlFor="edit_customer_name">
                                                                Company / Guest
                                                                Name
                                                            </Label>
                                                            <Input
                                                                id="edit_customer_name"
                                                                name="customer_name"
                                                                defaultValue={
                                                                    selectedBooking.customer_name
                                                                }
                                                                maxLength={255}
                                                                required
                                                                onBlur={(
                                                                    event,
                                                                ) => {
                                                                    event.currentTarget.value =
                                                                        capitalizeNameParts(
                                                                            event
                                                                                .currentTarget
                                                                                .value,
                                                                        );
                                                                }}
                                                            />
                                                            <InputError
                                                                message={
                                                                    errors.customer_name
                                                                }
                                                            />
                                                        </div>
                                                        <div className="grid gap-2">
                                                            <Label htmlFor="edit_customer_category">
                                                                Customer
                                                                category
                                                            </Label>
                                                            <select
                                                                id="edit_customer_category"
                                                                name="customer_category"
                                                                defaultValue={
                                                                    selectedBooking.customer_category
                                                                }
                                                                className={
                                                                    selectClassName
                                                                }
                                                                required
                                                            >
                                                                {Object.entries(
                                                                    categoryLabels,
                                                                ).map(
                                                                    ([
                                                                        value,
                                                                        label,
                                                                    ]) => (
                                                                        <option
                                                                            key={
                                                                                value
                                                                            }
                                                                            value={
                                                                                value
                                                                            }
                                                                        >
                                                                            {
                                                                                label
                                                                            }
                                                                        </option>
                                                                    ),
                                                                )}
                                                            </select>
                                                            <InputError
                                                                message={
                                                                    errors.customer_category
                                                                }
                                                            />
                                                        </div>
                                                        <div className="grid gap-2">
                                                            <Label htmlFor="edit_phone">
                                                                Tel No.
                                                            </Label>
                                                            <Input
                                                                id="edit_phone"
                                                                name="phone"
                                                                type="tel"
                                                                defaultValue={
                                                                    selectedBooking.phone
                                                                }
                                                                maxLength={50}
                                                                required
                                                            />
                                                            <InputError
                                                                message={
                                                                    errors.phone
                                                                }
                                                            />
                                                        </div>
                                                        <div className="grid gap-2">
                                                            <Label htmlFor="edit_buffet_date">
                                                                Buffet date
                                                            </Label>
                                                            <Input
                                                                id="edit_buffet_date"
                                                                name="buffet_date"
                                                                type="date"
                                                                defaultValue={
                                                                    selectedBooking.buffet_date ??
                                                                    ''
                                                                }
                                                                required
                                                            />
                                                            <InputError
                                                                message={
                                                                    errors.buffet_date
                                                                }
                                                            />
                                                        </div>
                                                        <div className="grid gap-2">
                                                            <Label htmlFor="edit_salesperson_id">
                                                                Salesperson
                                                            </Label>
                                                            <select
                                                                id="edit_salesperson_id"
                                                                name="salesperson_id"
                                                                defaultValue={
                                                                    selectedBooking
                                                                        .salesperson
                                                                        .id
                                                                }
                                                                className={
                                                                    selectClassName
                                                                }
                                                                required
                                                            >
                                                                {!salespeople.some(
                                                                    (
                                                                        salesperson,
                                                                    ) =>
                                                                        salesperson.id ===
                                                                        selectedBooking
                                                                            .salesperson
                                                                            .id,
                                                                ) && (
                                                                    <option
                                                                        value={
                                                                            selectedBooking
                                                                                .salesperson
                                                                                .id
                                                                        }
                                                                    >
                                                                        {
                                                                            selectedBooking
                                                                                .salesperson
                                                                                .name
                                                                        }{' '}
                                                                        (Inactive)
                                                                    </option>
                                                                )}
                                                                {salespeople.map(
                                                                    (
                                                                        salesperson,
                                                                    ) => (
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
                                                            <Label htmlFor="edit_price_category">
                                                                Price category
                                                            </Label>
                                                            <select
                                                                id="edit_price_category"
                                                                name="price_category"
                                                                defaultValue={
                                                                    selectedBooking.price_category ??
                                                                    ''
                                                                }
                                                                className={
                                                                    selectClassName
                                                                }
                                                                required
                                                            >
                                                                <option
                                                                    value=""
                                                                    disabled
                                                                >
                                                                    Select a
                                                                    price
                                                                    category
                                                                </option>
                                                                {Object.entries(
                                                                    priceCategoryLabels,
                                                                ).map(
                                                                    ([
                                                                        value,
                                                                        label,
                                                                    ]) => (
                                                                        <option
                                                                            key={
                                                                                value
                                                                            }
                                                                            value={
                                                                                value
                                                                            }
                                                                        >
                                                                            {
                                                                                label
                                                                            }
                                                                        </option>
                                                                    ),
                                                                )}
                                                            </select>
                                                            <InputError
                                                                message={
                                                                    errors.price_category
                                                                }
                                                            />
                                                        </div>
                                                        <div className="grid gap-2">
                                                            <Label htmlFor="edit_table_number">
                                                                Table No.
                                                            </Label>
                                                            <Input
                                                                id="edit_table_number"
                                                                name="table_number"
                                                                defaultValue={
                                                                    selectedBooking.table_number ??
                                                                    ''
                                                                }
                                                                maxLength={100}
                                                            />
                                                            <InputError
                                                                message={
                                                                    errors.table_number
                                                                }
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="grid gap-4 sm:grid-cols-3">
                                                        <div className="grid gap-2">
                                                            <Label htmlFor="edit_adult_count">
                                                                Adults
                                                            </Label>
                                                            <Input
                                                                id="edit_adult_count"
                                                                name="adult_count"
                                                                type="number"
                                                                min={0}
                                                                max={65535}
                                                                step={1}
                                                                defaultValue={
                                                                    selectedBooking.adult_count
                                                                }
                                                                required
                                                            />
                                                            <InputError
                                                                message={
                                                                    errors.adult_count
                                                                }
                                                            />
                                                        </div>
                                                        <div className="grid gap-2">
                                                            <Label htmlFor="edit_children_count">
                                                                Children
                                                            </Label>
                                                            <Input
                                                                id="edit_children_count"
                                                                name="children_count"
                                                                type="number"
                                                                min={0}
                                                                max={65535}
                                                                step={1}
                                                                defaultValue={
                                                                    selectedBooking.children_count
                                                                }
                                                                required
                                                            />
                                                            <InputError
                                                                message={
                                                                    errors.children_count
                                                                }
                                                            />
                                                        </div>
                                                        <div className="grid gap-2">
                                                            <Label htmlFor="edit_infant_count">
                                                                Infants
                                                            </Label>
                                                            <Input
                                                                id="edit_infant_count"
                                                                name="infant_count"
                                                                type="number"
                                                                min={0}
                                                                max={65535}
                                                                step={1}
                                                                defaultValue={
                                                                    selectedBooking.infant_count
                                                                }
                                                                required
                                                            />
                                                            <InputError
                                                                message={
                                                                    errors.infant_count
                                                                }
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="grid gap-4 sm:grid-cols-3">
                                                        <div className="grid gap-2">
                                                            <Label htmlFor="edit_adult_price">
                                                                Adult price
                                                            </Label>
                                                            <Input
                                                                id="edit_adult_price"
                                                                name="adult_price"
                                                                type="number"
                                                                min={0}
                                                                max={
                                                                    99999999.99
                                                                }
                                                                step="0.01"
                                                                defaultValue={
                                                                    selectedBooking.adult_price ??
                                                                    ''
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
                                                            <Label htmlFor="edit_children_price">
                                                                Children price
                                                            </Label>
                                                            <Input
                                                                id="edit_children_price"
                                                                name="children_price"
                                                                type="number"
                                                                min={0}
                                                                max={
                                                                    99999999.99
                                                                }
                                                                step="0.01"
                                                                defaultValue={
                                                                    selectedBooking.children_price ??
                                                                    ''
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
                                                            <Label htmlFor="edit_infant_price">
                                                                Infant price
                                                            </Label>
                                                            <Input
                                                                id="edit_infant_price"
                                                                name="infant_price"
                                                                type="number"
                                                                min={0}
                                                                max={
                                                                    99999999.99
                                                                }
                                                                step="0.01"
                                                                defaultValue={
                                                                    selectedBooking.infant_price ??
                                                                    ''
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
                                                    <div className="grid gap-2">
                                                        <Label htmlFor="edit_remarks">
                                                            Remarks
                                                        </Label>
                                                        <textarea
                                                            id="edit_remarks"
                                                            name="remarks"
                                                            rows={3}
                                                            maxLength={5000}
                                                            defaultValue={
                                                                selectedBooking.remarks ??
                                                                ''
                                                            }
                                                            className="w-full rounded-md border border-input bg-control px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/35"
                                                        />
                                                        <InputError
                                                            message={
                                                                errors.remarks
                                                            }
                                                        />
                                                    </div>
                                                </section>

                                                <section className="space-y-4 border-t pt-5">
                                                    <h3 className="text-sm font-semibold">
                                                        Payment details
                                                    </h3>
                                                    <div className="grid gap-4 sm:grid-cols-2">
                                                        <div className="grid gap-2">
                                                            <Label htmlFor="edit_payment_status">
                                                                Payment status
                                                            </Label>
                                                            <select
                                                                id="edit_payment_status"
                                                                name="payment_status"
                                                                defaultValue={
                                                                    selectedBooking.payment_status
                                                                }
                                                                className={
                                                                    selectClassName
                                                                }
                                                                required
                                                            >
                                                                <option value="paid">
                                                                    Paid
                                                                </option>
                                                                <option value="unpaid">
                                                                    Unpaid
                                                                </option>
                                                            </select>
                                                            <InputError
                                                                message={
                                                                    errors.payment_status
                                                                }
                                                            />
                                                        </div>
                                                        <div className="grid gap-2">
                                                            <Label htmlFor="edit_deposit_amount_received">
                                                                Deposit received
                                                            </Label>
                                                            <Input
                                                                id="edit_deposit_amount_received"
                                                                name="deposit_amount_received"
                                                                type="number"
                                                                min={0}
                                                                max="99999999999999.99"
                                                                step="0.01"
                                                                defaultValue={
                                                                    selectedBooking.deposit_amount_received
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
                                                            <Label htmlFor="edit_balance_amount_received">
                                                                Balance
                                                            </Label>
                                                            <Input
                                                                id="edit_balance_amount_received"
                                                                name="balance_amount_received"
                                                                type="number"
                                                                min={0}
                                                                max="99999999999999.99"
                                                                step="0.01"
                                                                defaultValue={
                                                                    selectedBooking.balance_amount_received
                                                                }
                                                                required
                                                            />
                                                            <InputError
                                                                message={
                                                                    errors.balance_amount_received
                                                                }
                                                            />
                                                        </div>
                                                        <div className="grid gap-2">
                                                            <Label htmlFor="edit_receipt_number">
                                                                Receipt No.
                                                            </Label>
                                                            <Input
                                                                id="edit_receipt_number"
                                                                name="receipt_number"
                                                                defaultValue={
                                                                    selectedBooking.receipt_number ??
                                                                    ''
                                                                }
                                                                maxLength={100}
                                                            />
                                                            <InputError
                                                                message={
                                                                    errors.receipt_number
                                                                }
                                                            />
                                                        </div>
                                                        <div className="grid gap-2">
                                                            <Label htmlFor="edit_voucher_number">
                                                                Voucher No.
                                                            </Label>
                                                            <Input
                                                                id="edit_voucher_number"
                                                                name="voucher_number"
                                                                defaultValue={
                                                                    selectedBooking.voucher_number ??
                                                                    ''
                                                                }
                                                                maxLength={100}
                                                            />
                                                            <InputError
                                                                message={
                                                                    errors.voucher_number
                                                                }
                                                            />
                                                        </div>
                                                    </div>
                                                </section>

                                                <div className="grid gap-2">
                                                    <Label htmlFor="edit_edited_by_salesperson_id">
                                                        Who&apos;s editing?
                                                    </Label>
                                                    <select
                                                        id="edit_edited_by_salesperson_id"
                                                        name="edited_by_salesperson_id"
                                                        defaultValue=""
                                                        className={
                                                            selectClassName
                                                        }
                                                        required
                                                    >
                                                        <option
                                                            value=""
                                                            disabled
                                                        >
                                                            Select your name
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
                                                            errors.edited_by_salesperson_id
                                                        }
                                                    />
                                                </div>

                                                <div className="flex justify-end">
                                                    <Button
                                                        type="submit"
                                                        disabled={processing}
                                                    >
                                                        Save changes
                                                    </Button>
                                                </div>
                                            </>
                                        )}
                                    </Form>
                                </DialogContent>
                            )}
                    </Dialog>

                    <Dialog
                        open={bookingPendingDeletion !== null}
                        onOpenChange={(open) => {
                            if (!open) {
                                setBookingPendingDeletion(null);
                            }
                        }}
                    >
                        {bookingPendingDeletion !== null && (
                            <DialogContent>
                                <DialogHeader className="pr-8 text-left">
                                    <DialogTitle>Delete booking?</DialogTitle>
                                    <DialogDescription>
                                        This action cannot be undone.
                                    </DialogDescription>
                                </DialogHeader>
                                <Form
                                    {...BookingController.destroy.form(
                                        bookingPendingDeletion.id,
                                    )}
                                    options={{ preserveScroll: true }}
                                    onSuccess={() => {
                                        setBookingPendingDeletion(null);
                                        setSelectedBookingId(null);
                                        setIsEditingSelectedBooking(false);
                                        setCurrentBookingPage(1);
                                    }}
                                    className="flex justify-end gap-2"
                                >
                                    {({ processing }) => (
                                        <>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                disabled={processing}
                                                onClick={() =>
                                                    setBookingPendingDeletion(
                                                        null,
                                                    )
                                                }
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                type="submit"
                                                variant="destructive"
                                                disabled={processing}
                                            >
                                                Delete booking
                                            </Button>
                                        </>
                                    )}
                                </Form>
                            </DialogContent>
                        )}
                    </Dialog>

                    <section className="space-y-4">
                        <Heading
                            variant="small"
                            title="Bookings"
                            description={`${filteredBookings.length} bookings match your filters`}
                        />

                        <div className="grid gap-4 rounded-xl border p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                <div className="grid gap-2">
                                    <Label htmlFor="guest_name_search">
                                        Search guest name
                                    </Label>
                                    <Input
                                        id="guest_name_search"
                                        type="search"
                                        value={guestNameSearch}
                                        onChange={(event) => {
                                            setGuestNameSearch(
                                                event.target.value,
                                            );
                                            setCurrentBookingPage(1);
                                            setSelectedBookingId(null);
                                            setIsEditingSelectedBooking(false);
                                        }}
                                        placeholder="Enter guest name"
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="buffet_date_filter">
                                        Filter by date
                                    </Label>
                                    <Input
                                        id="buffet_date_filter"
                                        type="date"
                                        value={buffetDateFilter}
                                        onChange={(event) => {
                                            setBuffetDateFilter(
                                                event.target.value,
                                            );
                                            setCurrentBookingPage(1);
                                            setSelectedBookingId(null);
                                            setIsEditingSelectedBooking(false);
                                        }}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="payment_status_filter">
                                        Filter by payment
                                    </Label>
                                    <select
                                        id="payment_status_filter"
                                        value={paymentStatusFilter}
                                        onChange={(event) => {
                                            const status = event.target.value;

                                            if (
                                                status === '' ||
                                                status === 'paid' ||
                                                status === 'unpaid'
                                            ) {
                                                setPaymentStatusFilter(status);
                                            }

                                            setCurrentBookingPage(1);
                                            setSelectedBookingId(null);
                                            setIsEditingSelectedBooking(false);
                                        }}
                                        className={selectClassName}
                                    >
                                        <option value="">
                                            All payment statuses
                                        </option>
                                        <option value="paid">Paid</option>
                                        <option value="unpaid">Unpaid</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => window.print()}
                                    disabled={
                                        buffetDateFilter === '' ||
                                        printableBookings.length === 0
                                    }
                                >
                                    <Printer />
                                    Print guest list
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setGuestNameSearch('');
                                        setBuffetDateFilter('');
                                        setPaymentStatusFilter('');
                                        setCurrentBookingPage(1);
                                        setSelectedBookingId(null);
                                        setIsEditingSelectedBooking(false);
                                    }}
                                    disabled={
                                        guestNameSearch === '' &&
                                        buffetDateFilter === '' &&
                                        paymentStatusFilter === ''
                                    }
                                >
                                    Clear filters
                                </Button>
                            </div>
                        </div>

                        {bookings.length === 0 ? (
                            <p className="rounded-xl border p-6 text-sm text-muted-foreground">
                                No bookings have been added yet.
                            </p>
                        ) : filteredBookings.length === 0 ? (
                            <p className="rounded-xl border p-6 text-sm text-muted-foreground">
                                No bookings match your search and filters.
                            </p>
                        ) : (
                            <div className="grid gap-4">
                                {paginatedBookings.map((booking, index) => (
                                    <article
                                        key={booking.id}
                                        className={`overflow-hidden rounded-xl border bg-card shadow-sm transition-colors ${
                                            selectedBooking?.id === booking.id
                                                ? 'border-primary ring-1 ring-primary'
                                                : 'hover:border-primary'
                                        }`}
                                    >
                                        <button
                                            type="button"
                                            aria-expanded={
                                                selectedBookingId === booking.id
                                            }
                                            aria-controls={
                                                selectedBookingId === booking.id
                                                    ? `booking-details-${booking.id}`
                                                    : undefined
                                            }
                                            onClick={() =>
                                                selectBooking(booking)
                                            }
                                            className="block w-full p-5 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
                                        >
                                            <header className="flex items-start justify-between gap-4">
                                                <div>
                                                    <h3 className="font-semibold">
                                                        {firstBookingIndex +
                                                            index +
                                                            1}
                                                        .{' '}
                                                        {booking.customer_name}
                                                    </h3>
                                                    <p className="mt-1 text-sm text-muted-foreground">
                                                        {
                                                            booking.salesperson
                                                                .name
                                                        }
                                                        {booking.edited_by !==
                                                            null && (
                                                            <>
                                                                <span className="mx-1.5 opacity-60">
                                                                    |
                                                                </span>
                                                                Edited by{' '}
                                                                {
                                                                    booking
                                                                        .edited_by
                                                                        .name
                                                                }
                                                            </>
                                                        )}
                                                    </p>
                                                </div>
                                                <div className="shrink-0 text-right">
                                                    <time
                                                        dateTime={
                                                            booking.buffet_date ??
                                                            undefined
                                                        }
                                                        className="text-sm font-medium"
                                                    >
                                                        {formatBuffetDate(
                                                            booking.buffet_date,
                                                        )}
                                                    </time>
                                                    <p className="mt-1 text-sm text-muted-foreground">
                                                        {
                                                            categoryLabels[
                                                                booking
                                                                    .customer_category
                                                            ]
                                                        }
                                                    </p>
                                                </div>
                                            </header>
                                        </button>
                                        {selectedBookingId === booking.id && (
                                            <section
                                                id={`booking-details-${booking.id}`}
                                                className="border-t bg-muted/20 p-5"
                                            >
                                                <div className="flex items-start justify-between gap-4">
                                                    <h4 className="font-semibold">
                                                        Booking details
                                                    </h4>
                                                </div>
                                                <div
                                                    className="mt-4 flex flex-wrap items-center gap-3"
                                                    role="group"
                                                    aria-label="Payment details"
                                                >
                                                    <Badge
                                                        className={`rounded-full px-4 py-2 text-sm ${
                                                            getDisplayedPaymentStatus(
                                                                booking,
                                                            ) === 'paid'
                                                                ? 'border-emerald-300 bg-emerald-100 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200'
                                                                : 'border-amber-300 bg-amber-100 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200'
                                                        }`}
                                                        variant="outline"
                                                    >
                                                        {getDisplayedPaymentStatus(
                                                            booking,
                                                        ) === 'paid'
                                                            ? 'Paid'
                                                            : 'Unpaid'}
                                                    </Badge>
                                                    <Badge
                                                        className="rounded-full border-border/70 bg-card px-4 py-2 text-sm text-foreground shadow-[0_0_12px_color-mix(in_srgb,var(--color-primary)_20%,transparent)]"
                                                        variant="outline"
                                                    >
                                                        Deposit{' '}
                                                        <span className="opacity-60">
                                                            |
                                                        </span>
                                                        {formatRinggit(
                                                            booking.deposit_amount_received,
                                                        )}
                                                    </Badge>
                                                    <Badge
                                                        className="rounded-full border-border/70 bg-card px-4 py-2 text-sm text-foreground shadow-[0_0_12px_color-mix(in_srgb,var(--color-primary)_20%,transparent)]"
                                                        variant="outline"
                                                    >
                                                        Balance{' '}
                                                        <span className="opacity-60">
                                                            |
                                                        </span>
                                                        {formatOutstandingBalance(
                                                            booking,
                                                        )}
                                                    </Badge>
                                                </div>
                                                <div
                                                    className="mt-3 flex flex-wrap gap-2"
                                                    role="group"
                                                    aria-label="Guest counts"
                                                >
                                                    <Badge
                                                        className="gap-2 rounded-full border-border/70 bg-card px-4 py-2 text-sm text-foreground shadow-[0_0_12px_color-mix(in_srgb,var(--color-primary)_20%,transparent)]"
                                                        variant="outline"
                                                    >
                                                        <span>
                                                            {
                                                                booking.adult_count
                                                            }
                                                        </span>
                                                        <span>
                                                            {booking.adult_count ===
                                                            1
                                                                ? 'Adult'
                                                                : 'Adults'}
                                                        </span>
                                                    </Badge>
                                                    <Badge
                                                        className="gap-2 rounded-full border-border/70 bg-card px-4 py-2 text-sm text-foreground shadow-[0_0_12px_color-mix(in_srgb,var(--color-primary)_20%,transparent)]"
                                                        variant="outline"
                                                    >
                                                        <span>
                                                            {
                                                                booking.children_count
                                                            }
                                                        </span>
                                                        <span>
                                                            {booking.children_count ===
                                                            1
                                                                ? 'Child'
                                                                : 'Children'}
                                                        </span>
                                                    </Badge>
                                                    <Badge
                                                        className="gap-2 rounded-full border-border/70 bg-card px-4 py-2 text-sm text-foreground shadow-[0_0_12px_color-mix(in_srgb,var(--color-primary)_20%,transparent)]"
                                                        variant="outline"
                                                    >
                                                        <span>
                                                            {
                                                                booking.infant_count
                                                            }
                                                        </span>
                                                        <span>
                                                            {booking.infant_count ===
                                                            1
                                                                ? 'Infant'
                                                                : 'Infants'}
                                                        </span>
                                                    </Badge>
                                                </div>
                                                <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                                                    <dl>
                                                        <div>
                                                            <dt className="text-sm text-muted-foreground">
                                                                Total amount
                                                            </dt>
                                                            <dd className="text-lg font-semibold text-primary">
                                                                {booking.total_amount ===
                                                                null
                                                                    ? 'Price not recorded'
                                                                    : formatRinggit(
                                                                          booking.total_amount,
                                                                      )}
                                                            </dd>
                                                        </div>
                                                    </dl>
                                                    <div className="flex gap-2">
                                                        <Button
                                                            type="button"
                                                            variant="destructive"
                                                            onClick={() =>
                                                                setBookingPendingDeletion(
                                                                    booking,
                                                                )
                                                            }
                                                        >
                                                            Delete
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            onClick={
                                                                startSelectedBookingEdit
                                                            }
                                                        >
                                                            Edit
                                                        </Button>
                                                    </div>
                                                </div>
                                            </section>
                                        )}
                                    </article>
                                ))}
                                {totalBookingPages > 1 && (
                                    <nav
                                        aria-label="Booking list pages"
                                        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <p className="text-sm text-muted-foreground">
                                            Showing {firstBookingIndex + 1} to{' '}
                                            {Math.min(
                                                firstBookingIndex +
                                                    bookingsPerPage,
                                                filteredBookings.length,
                                            )}{' '}
                                            of {filteredBookings.length}{' '}
                                            bookings
                                        </p>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                disabled={
                                                    currentBookingPage === 1
                                                }
                                                onClick={() => {
                                                    setCurrentBookingPage(
                                                        currentBookingPage - 1,
                                                    );
                                                    setSelectedBookingId(null);
                                                    setIsEditingSelectedBooking(
                                                        false,
                                                    );
                                                }}
                                            >
                                                Previous
                                            </Button>
                                            <span
                                                aria-live="polite"
                                                className="min-w-20 text-center text-sm text-muted-foreground"
                                            >
                                                Page {currentBookingPage} of{' '}
                                                {totalBookingPages}
                                            </span>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                disabled={
                                                    currentBookingPage ===
                                                    totalBookingPages
                                                }
                                                onClick={() => {
                                                    setCurrentBookingPage(
                                                        currentBookingPage + 1,
                                                    );
                                                    setSelectedBookingId(null);
                                                    setIsEditingSelectedBooking(
                                                        false,
                                                    );
                                                }}
                                            >
                                                Next
                                            </Button>
                                        </div>
                                    </nav>
                                )}
                            </div>
                        )}
                    </section>
                </div>
            </main>

            <style>{`
                .guest-list-print { font-family: Arial, Helvetica, sans-serif; color: #000; }
                .guest-list-print table { width: 100%; border-collapse: collapse; margin: 12px 0 20px; font-size: 9pt; }
                .guest-list-print th, .guest-list-print td { border: 1px solid #000; padding: 4px 5px; text-align: left; vertical-align: top; }
                .guest-list-print th { font-weight: 700; }
                .guest-list-print h2 { font-size: 12pt; font-weight: 700; margin: 14px 0 4px; }
                .guest-list-print .print-summary { font-size: 10pt; line-height: 1.5; }
               @media print {
    @page {
        size: A4 landscape;
        margin-top: 10mm;
        margin-bottom: 25mm;
        margin-left: 25mm;
        margin-right: 25mm;
    }

    body {
        margin: 0 !important;
        padding: 0 !important;
        height: auto !important;
        min-height: 0 !important;
        overflow: visible !important;
    }

    .booking-screen {
    display: none !important;
    }

    body > #app > * {
        height: auto !important;
        min-height: 0 !important;
    }

    .guest-list-print {
        display: block !important;
        position: static !important;
        width: 100% !important;
        height: auto !important;
        min-height: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        overflow: visible !important;

        font-family: Arial, Helvetica, sans-serif !important;
        font-size: 9pt;
        color: black !important;
    }

    .guest-list-print table {
        width: 100%;
        border-collapse: collapse;
        table-layout: auto;
    }

    .guest-list-print thead {
        display: table-header-group;
    }

    .guest-list-print tr {
        break-inside: avoid;
        page-break-inside: avoid;
    }

    .guest-list-print h2 {
        break-after: avoid;
    }
}
            `}</style>
            <section
                className="guest-list-print"
                aria-label="Buffet guest list"
            >
                <div className="print-summary">
                    <div>
                        <strong>DATE:</strong>{' '}
                        {formatBuffetDate(buffetDateFilter || null)}
                    </div>
                    <div>
                        <strong>DAY:</strong>{' '}
                        {buffetDateFilter
                            ? new Date(`${buffetDateFilter}T00:00:00`)
                                  .toLocaleDateString('en-MY', {
                                      weekday: 'long',
                                  })
                                  .toUpperCase()
                            : '-'}
                    </div>
                    <div>
                        <strong>GRAND TOTAL:</strong> {printableGuestCount}
                    </div>
                </div>
                {(['PAID', 'UNPAID', 'ENT', 'SEMINAR'] as const).map(
                    (section) => {
                        const rows = printableBookings.filter((booking) => {
                            if (section === 'ENT')
                                return (
                                    booking.price_category === 'entertainment'
                                );
                            if (section === 'SEMINAR')
                                return booking.price_category === 'seminar';
                            if (
                                booking.price_category === 'entertainment' ||
                                booking.price_category === 'seminar'
                            )
                                return false;
                            return (
                                getDisplayedPaymentStatus(booking) ===
                                section.toLowerCase()
                            );
                        });
                        const sum = (
                            key:
                                | 'adult_count'
                                | 'children_count'
                                | 'infant_count',
                        ) =>
                            rows.reduce(
                                (total, booking) => total + booking[key],
                                0,
                            );
                        return (
                            <div key={section}>
                                <h2>{section}</h2>
                                <table>
                                    <thead>
                                        <tr>
                                            <th>GUEST NAME</th>
                                            <th>ADULT</th>
                                            <th>CHILDREN</th>
                                            <th>INFANT</th>
                                            <th>PAYMENT STATUS</th>
                                            <th>OR NO</th>
                                            <th>DEPOSIT</th>
                                            <th>BALANCE</th>
                                            <th>FULL PAYMENT</th>
                                            <th>TABLE NO</th>
                                            <th>PIC</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {rows.map((booking) => (
                                            <tr key={booking.id}>
                                                <td>{booking.customer_name}</td>
                                                <td>
                                                    {booking.adult_count || ''}
                                                </td>
                                                <td>
                                                    {booking.children_count ||
                                                        ''}
                                                </td>
                                                <td>
                                                    {booking.infant_count || ''}
                                                </td>
                                                <td>
                                                    {getDisplayedPaymentStatus(
                                                        booking,
                                                    ).toUpperCase()}
                                                </td>
                                                <td>
                                                    {booking.receipt_number ||
                                                        ''}
                                                </td>
                                                <td>
                                                    {Number(
                                                        booking.deposit_amount_received,
                                                    ) || ''}
                                                </td>
                                                <td>
                                                    {Number(
                                                        booking.balance_amount_received,
                                                    ) || ''}
                                                </td>
                                                <td>
                                                    {getDisplayedPaymentStatus(
                                                        booking,
                                                    ) === 'paid'
                                                        ? Number(
                                                              booking.deposit_amount_received ||
                                                                  0,
                                                          ) +
                                                              Number(
                                                                  booking.balance_amount_received ||
                                                                      0,
                                                              ) || ''
                                                        : ''}
                                                </td>
                                                <td>
                                                    {booking.table_number || ''}
                                                </td>
                                                <td>
                                                    {booking.salesperson
                                                        ?.name || ''}
                                                </td>
                                            </tr>
                                        ))}
                                        <tr>
                                            <th>TOTAL</th>
                                            <th>{sum('adult_count')}</th>
                                            <th>{sum('children_count')}</th>
                                            <th>{sum('infant_count')}</th>
                                            <th colSpan={7}> </th>
                                        </tr>

                                        <tr>
                                            <th
                                                colSpan={4}
                                                style={{ textAlign: 'center' }}
                                            >
                                                TOTAL GUESTS:{''}
                                                {sum('adult_count') +
                                                    sum('children_count') +
                                                    sum('infant_count')}
                                            </th>
                                            <th colSpan={7}></th>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        );
                    },
                )}
            </section>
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
