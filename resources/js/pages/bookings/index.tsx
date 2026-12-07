import { Form, Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import BookingController from '@/actions/App/Http/Controllers/BookingController';
import SalespersonController from '@/actions/App/Http/Controllers/SalespersonController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index as bookingsIndex } from '@/routes/bookings';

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

            <main className="space-y-8 p-4 md:p-8">
                <Heading
                    title="Customer bookings"
                    description="Record customer details and the salesperson handling each booking."
                />

                <section className="rounded-xl border bg-card p-5 shadow-sm">
                    <p className="text-sm text-muted-foreground">
                        Total booking value
                    </p>
                    <p className="mt-1 text-2xl font-semibold">
                        {formatRinggit(totalAmount)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        From {pricedBookingCount} booking
                        {pricedBookingCount === 1 ? '' : 's'} with prices
                        entered
                    </p>
                </section>

                <section className="rounded-xl border p-6">
                    <Heading
                        variant="small"
                        title="Add a booking"
                        description="Choose the price category quoted by the salesperson."
                    />

                    <Form
                        {...BookingController.store.form()}
                        options={{ preserveScroll: true }}
                        resetOnSuccess={['customer_name', 'phone']}
                        className="mt-6 grid gap-5 md:grid-cols-2"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="grid gap-3">
                                    <div className="grid gap-2">
                                        <Label htmlFor="salesperson_id">
                                            Salesperson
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
                                            {salespeople.map((salesperson) => (
                                                <option
                                                    key={salesperson.id}
                                                    value={salesperson.id}
                                                >
                                                    {salesperson.name}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError
                                            message={errors.salesperson_id}
                                        />
                                    </div>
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
                                    {salespeople.length === 0 && (
                                        <p className="text-sm text-muted-foreground">
                                            Add a salesperson to continue.
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="customer_name">
                                        Company / Client Name
                                    </Label>
                                    <Input
                                        id="customer_name"
                                        name="customer_name"
                                        required
                                        maxLength={255}
                                        autoComplete="organization"
                                    />
                                    <InputError
                                        message={errors.customer_name}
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
                                        message={errors.customer_category}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="phone">Tel no.</Label>
                                    <Input
                                        id="phone"
                                        name="phone"
                                        type="tel"
                                        required
                                        maxLength={50}
                                        autoComplete="tel"
                                    />
                                    <InputError message={errors.phone} />
                                </div>

                                <fieldset className="grid gap-3 md:col-span-2">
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
                                                defaultValue={0}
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
                                                defaultValue={0}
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
                                                defaultValue={0}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <InputError message={errors.adult_count} />
                                    <InputError
                                        message={errors.children_count}
                                    />
                                    <InputError message={errors.infant_count} />
                                </fieldset>

                                <fieldset className="grid gap-3 md:col-span-2">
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
                                                        event.target.value,
                                                    )
                                                }
                                                required
                                            />
                                            <InputError
                                                message={errors.adult_price}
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
                                                        event.target.value,
                                                    )
                                                }
                                                required
                                            />
                                            <InputError
                                                message={errors.children_price}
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
                                                required
                                            />
                                            <InputError
                                                message={errors.infant_price}
                                            />
                                        </div>
                                    </div>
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
                                            <option key={value} value={value}>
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
                                    <InputError message={errors.buffet_date} />
                                </div>

                                <div className="flex items-end">
                                    <Button disabled={processing}>
                                        Submit Booking
                                    </Button>
                                </div>
                            </>
                        )}
                    </Form>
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
                        <div className="grid gap-4 md:grid-cols-2">
                            {bookings.map((booking, index) => (
                                <article
                                    key={booking.id}
                                    className="space-y-4 rounded-xl border bg-card p-5 shadow-sm"
                                >
                                    <header className="flex items-start justify-between gap-4 border-b pb-3">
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
                                                · {booking.salesperson.name}
                                            </p>
                                        </div>
                                        <time
                                            dateTime={
                                                booking.buffet_date ?? undefined
                                            }
                                            className="shrink-0 text-sm font-medium"
                                        >
                                            Buffet:{' '}
                                            {booking.buffet_date ?? 'Not set'}
                                        </time>
                                    </header>
                                    <dl className="grid gap-4 text-sm sm:grid-cols-2">
                                        <div>
                                            <dt className="text-muted-foreground">
                                                Tel no.
                                            </dt>
                                            <dd className="mt-1 font-medium">
                                                {booking.phone}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted-foreground">
                                                Salesperson
                                            </dt>
                                            <dd className="mt-1 font-medium">
                                                {booking.salesperson.name}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted-foreground">
                                                Buffet price category
                                            </dt>
                                            <dd className="mt-1 font-medium">
                                                {booking.price_category
                                                    ? priceCategoryLabels[
                                                          booking.price_category
                                                      ]
                                                    : 'Not set'}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted-foreground">
                                                Guests
                                            </dt>
                                            <dd className="mt-1 font-medium">
                                                {booking.adult_count} adults ·{' '}
                                                {booking.children_count}{' '}
                                                children ·{' '}
                                                {booking.infant_count} infants
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted-foreground">
                                                Total booking value
                                            </dt>
                                            <dd className="mt-1 font-semibold">
                                                {booking.total_amount === null
                                                    ? 'Price not recorded'
                                                    : formatRinggit(
                                                          booking.total_amount,
                                                      )}
                                            </dd>
                                        </div>
                                    </dl>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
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
