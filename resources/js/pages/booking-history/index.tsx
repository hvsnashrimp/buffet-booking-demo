import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import { index as bookingHistoryIndex } from '@/routes/booking-history';

type BookingEditHistory = {
    id: number;
    changed_fields: string[];
    edited_at: string;
    booking_id: number;
    customer_name: string;
    buffet_date: string;
    table_number: string | null;
    editor_name: string;
};

type PageProps = {
    histories: BookingEditHistory[];
};

const fieldLabels: Record<string, string> = {
    salesperson_id: 'Assigned salesperson',
    customer_name: 'Guest name',
    customer_category: 'Customer category',
    price_category: 'Price category',
    phone: 'Phone',
    adult_count: 'Adult count',
    children_count: 'Children count',
    infant_count: 'Infant count',
    adult_price: 'Adult price',
    children_price: 'Children price',
    infant_price: 'Infant price',
    buffet_date: 'Buffet date',
    table_number: 'Table number',
    payment_status: 'Payment status',
    deposit_amount_received: 'Deposit received',
    balance_amount_received: 'Balance received',
    receipt_number: 'Receipt number',
    voucher_number: 'Voucher number',
    remarks: 'Remarks',
};

function formatEditedAt(value: string): string {
    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));
}

function formatBuffetDate(value: string): string {
    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
    }).format(new Date(`${value}T00:00:00`));
}

export default function BookingHistory({ histories }: PageProps) {
    return (
        <>
            <Head title="Booking History" />

            <main className="space-y-8 p-4 md:p-8">
                <Heading
                    title="Booking History"
                    description="See which booking details were changed, who saved them, and when."
                />

                {histories.length === 0 ? (
                    <p className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
                        No saved booking edits yet.
                    </p>
                ) : (
                    <div className="divide-y divide-border rounded-xl border border-border bg-card text-card-foreground shadow-sm">
                        {histories.map((history) => (
                            <article
                                key={history.id}
                                className="space-y-3 p-4 md:p-5"
                            >
                                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                                    <div>
                                        <p className="font-medium">
                                            {history.customer_name}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            Booking #{history.booking_id}
                                            {' · '}
                                            {formatBuffetDate(
                                                history.buffet_date,
                                            )}
                                            {' · '}
                                            Table {history.table_number ?? '-'}
                                        </p>
                                    </div>
                                    <p className="text-sm sm:text-right">
                                        <span className="font-medium text-foreground">
                                            Edited by {history.editor_name}
                                        </span>
                                        <br />
                                        <span className="text-muted-foreground">
                                            {formatEditedAt(history.edited_at)}
                                        </span>
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-sm font-medium">
                                        Changed:
                                    </span>
                                    {history.changed_fields.map((field) => (
                                        <span
                                            key={field}
                                            className="rounded-md border border-border bg-muted px-2 py-1 text-xs font-medium text-foreground"
                                        >
                                            {fieldLabels[field] ?? field}
                                        </span>
                                    ))}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </main>
        </>
    );
}

BookingHistory.layout = {
    breadcrumbs: [
        {
            title: 'Booking History',
            href: bookingHistoryIndex(),
        },
    ],
};
