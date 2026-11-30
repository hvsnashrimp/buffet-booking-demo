import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type ChangeValue = {
    from: string | number | null;
    to: string | number | null;
};

type BookingEdit = {
    id: number;
    salesperson_name: string;
    changes: Record<string, ChangeValue>;
    edited_at: string;
};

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
    created_at: string;
    edits: BookingEdit[];
};

type Props = {
    booking: Booking;
};

const fieldLabels: Record<string, string> = {
    customer_name: 'Customer name',
    phone: 'Phone number',
    starts_at: 'Booking date and time',
    guest_count: 'Number of guests',
    package: 'Package',
    payment_status: 'Payment / deposit status',
    notes: 'Notes',
};

const paymentStatusLabels: Record<string, string> = {
    not_paid: 'Not paid',
    deposit_paid: 'Deposit paid',
    paid: 'Paid',
};

function formatDate(value: string): string {
    return new Date(value.replace(' ', 'T')).toLocaleString();
}

function displayValue(field: string, value: string | number | null): string {
    if (value === null || value === '') {
        return '—';
    }

    if (field === 'starts_at' && typeof value === 'string') {
        return formatDate(value);
    }

    if (field === 'payment_status' && typeof value === 'string') {
        return paymentStatusLabels[value] ?? value;
    }

    return String(value);
}

export default function BookingShow({ booking }: Props) {
    return (
        <>
            <Head title={`Booking ${booking.id}`} />
            <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                        <Link
                            href="/bookings"
                            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:underline"
                        >
                            <ArrowLeft className="size-4" />
                            All bookings
                        </Link>
                        <h1 className="mt-2 text-2xl font-semibold">
                            {booking.customer_name}
                        </h1>
                        <p className="text-muted-foreground">
                            Booking #{booking.id}
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={`/bookings/${booking.id}/edit`}>
                            <Pencil className="mr-2 size-4" />
                            Edit booking
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Booking details</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-5 sm:grid-cols-2">
                        <Detail label="Phone number" value={booking.phone} />
                        <Detail
                            label="Booking date and time"
                            value={formatDate(booking.starts_at)}
                        />
                        <Detail
                            label="Number of guests"
                            value={String(booking.guest_count)}
                        />
                        <Detail label="Package" value={booking.package} />
                        <Detail
                            label="Payment / deposit status"
                            value={
                                paymentStatusLabels[booking.payment_status] ??
                                booking.payment_status
                            }
                        />
                        <Detail
                            label="Entered by"
                            value={booking.salesperson_name}
                        />
                        <Detail label="Notes" value={booking.notes || '—'} />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Change history</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        <div className="border-l-2 pl-4">
                            <p className="font-medium">
                                Booking created by {booking.salesperson_name}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {formatDate(booking.created_at)}
                            </p>
                        </div>

                        {booking.edits.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                No edits have been recorded.
                            </p>
                        ) : (
                            booking.edits.map((edit) => (
                                <div key={edit.id} className="border-l-2 pl-4">
                                    <p className="font-medium">
                                        Edited by {edit.salesperson_name}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {formatDate(edit.edited_at)}
                                    </p>
                                    <ul className="mt-2 space-y-1 text-sm">
                                        {Object.entries(edit.changes).map(
                                            ([field, change]) => (
                                                <li key={field}>
                                                    <span className="font-medium">
                                                        {fieldLabels[field] ??
                                                            field}
                                                        :
                                                    </span>{' '}
                                                    {displayValue(
                                                        field,
                                                        change.from,
                                                    )}{' '}
                                                    →{' '}
                                                    {displayValue(
                                                        field,
                                                        change.to,
                                                    )}
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

function Detail({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="font-medium">{value}</p>
        </div>
    );
}
