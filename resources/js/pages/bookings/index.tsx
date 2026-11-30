import { Head, Link } from '@inertiajs/react';
import { CalendarPlus, ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

type Booking = {
    id: number;
    customer_name: string;
    phone: string;
    starts_at: string;
    guest_count: number;
    package: string;
    payment_status: string;
    salesperson_name: string;
};

type Props = {
    bookings: {
        data: Booking[];
        links: { url: string | null; label: string; active: boolean }[];
    };
};

const paymentStatusLabels: Record<string, string> = {
    not_paid: 'Not paid',
    deposit_paid: 'Deposit paid',
    paid: 'Paid',
};

function formatDate(value: string): string {
    return new Date(value.replace(' ', 'T')).toLocaleString();
}

function paginationLabel(label: string): string {
    return label
        .replace(/<[^>]*>/g, '')
        .replace(/&laquo;/g, '‹')
        .replace(/&raquo;/g, '›');
}

export default function BookingsIndex({ bookings }: Props) {
    return (
        <>
            <Head title="Bookings" />
            <div className="space-y-6 p-4 md:p-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-semibold">Bookings</h1>
                        <p className="text-muted-foreground">
                            Manage buffet bookings for the sales team.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/bookings/create">
                            <CalendarPlus className="mr-2 size-4" />
                            New booking
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>All bookings</CardTitle>
                        <CardDescription>
                            {bookings.data.length} booking
                            {bookings.data.length === 1 ? '' : 's'} on this page
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {bookings.data.length === 0 ? (
                            <div className="flex flex-col items-center gap-3 py-12 text-center">
                                <ClipboardList className="size-9 text-muted-foreground" />
                                <p className="font-medium">No bookings yet</p>
                                <p className="text-sm text-muted-foreground">
                                    Create the first booking to get started.
                                </p>
                                <Button asChild variant="outline">
                                    <Link href="/bookings/create">
                                        Create booking
                                    </Link>
                                </Button>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[760px] text-left text-sm">
                                    <thead className="border-b text-muted-foreground">
                                        <tr>
                                            <th className="px-3 py-3 font-medium">
                                                Customer
                                            </th>
                                            <th className="px-3 py-3 font-medium">
                                                Booking date
                                            </th>
                                            <th className="px-3 py-3 font-medium">
                                                Guests
                                            </th>
                                            <th className="px-3 py-3 font-medium">
                                                Package
                                            </th>
                                            <th className="px-3 py-3 font-medium">
                                                Payment
                                            </th>
                                            <th className="px-3 py-3 font-medium">
                                                Salesperson
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {bookings.data.map((booking) => (
                                            <tr
                                                key={booking.id}
                                                className="border-b last:border-0"
                                            >
                                                <td className="px-3 py-4">
                                                    <Link
                                                        href={`/bookings/${booking.id}`}
                                                        className="font-medium underline-offset-4 hover:underline"
                                                    >
                                                        {booking.customer_name}
                                                    </Link>
                                                    <div className="text-xs text-muted-foreground">
                                                        {booking.phone}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-4">
                                                    {formatDate(
                                                        booking.starts_at,
                                                    )}
                                                </td>
                                                <td className="px-3 py-4">
                                                    {booking.guest_count}
                                                </td>
                                                <td className="px-3 py-4">
                                                    {booking.package}
                                                </td>
                                                <td className="px-3 py-4">
                                                    {paymentStatusLabels[
                                                        booking.payment_status
                                                    ] ?? booking.payment_status}
                                                </td>
                                                <td className="px-3 py-4">
                                                    {booking.salesperson_name}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {bookings.links.length > 3 && (
                            <nav
                                aria-label="Booking pages"
                                className="mt-5 flex flex-wrap gap-2"
                            >
                                {bookings.links.map((link, index) => (
                                    <Button
                                        key={`${link.label}-${index}`}
                                        asChild={Boolean(link.url)}
                                        size="sm"
                                        variant={
                                            link.active ? 'default' : 'outline'
                                        }
                                        disabled={!link.url}
                                    >
                                        {link.url ? (
                                            <Link href={link.url}>
                                                {paginationLabel(link.label)}
                                            </Link>
                                        ) : (
                                            <span>
                                                {paginationLabel(link.label)}
                                            </span>
                                        )}
                                    </Button>
                                ))}
                            </nav>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
