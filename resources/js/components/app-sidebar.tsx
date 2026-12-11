import { Link } from '@inertiajs/react';
import { CalendarDays, DollarSign, History, Users } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { index as bookingsIndex } from '@/routes/bookings';
import { index as bookingHistoryIndex } from '@/routes/booking-history';
import { index as buffetPricesIndex } from '@/routes/buffet-prices';
import { index as salespeopleIndex } from '@/routes/salespeople';

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={bookingsIndex()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarMenu className="px-2 py-2">
                <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="Bookings">
                        <Link href={bookingsIndex()} prefetch>
                            <CalendarDays />
                            <span>Bookings</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="Booking History">
                        <Link href={bookingHistoryIndex()} prefetch>
                            <History />
                            <span>Booking History</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="Salesperson">
                        <Link href={salespeopleIndex()} prefetch>
                            <Users />
                            <span>Salesperson</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="Buffet Prices">
                        <Link href={buffetPricesIndex()} prefetch>
                            <DollarSign />
                            <span>Buffet Prices</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
