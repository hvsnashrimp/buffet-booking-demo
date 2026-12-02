import { Form, Head } from '@inertiajs/react';
import SalespersonController from '@/actions/App/Http/Controllers/SalespersonController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index as salespeopleIndex } from '@/routes/salespeople';

type Salesperson = {
    id: number;
    name: string;
    is_active: boolean;
};

type PageProps = {
    salespeople: Salesperson[];
};

export default function Salespeople({ salespeople }: PageProps) {
    return (
        <>
            <Head title="Salespeople" />

            <main className="space-y-8 p-4 md:p-8">
                <Heading
                    title="Salespeople"
                    description="Manage the active salespeople available when adding bookings."
                />

                <section className="rounded-xl border p-6">
                    <Heading variant="small" title="Add a salesperson" />

                    <Form
                        {...SalespersonController.store.form()}
                        options={{ preserveScroll: true }}
                        resetOnSuccess
                        className="mt-5 flex max-w-xl flex-col gap-3 sm:flex-row sm:items-end"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="grid flex-1 gap-2">
                                    <Label htmlFor="name">Name</Label>
                                    <Input
                                        id="name"
                                        name="name"
                                        required
                                        maxLength={255}
                                        autoComplete="name"
                                    />
                                    <InputError
                                        message={
                                            errors.name ??
                                            errors.normalized_name
                                        }
                                    />
                                </div>
                                <Button disabled={processing}>
                                    Add salesperson
                                </Button>
                            </>
                        )}
                    </Form>
                </section>

                <section className="space-y-4">
                    <Heading variant="small" title="Salesperson list" />

                    {salespeople.length === 0 ? (
                        <p className="rounded-xl border p-6 text-sm text-muted-foreground">
                            No salespeople have been added yet.
                        </p>
                    ) : (
                        <div className="divide-y rounded-xl border">
                            {salespeople.map((salesperson) => (
                                <div
                                    key={salesperson.id}
                                    className="flex items-center justify-between gap-4 p-4"
                                >
                                    <div>
                                        <p className="font-medium">
                                            {salesperson.name}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {salesperson.is_active
                                                ? 'Active'
                                                : 'Inactive'}
                                        </p>
                                    </div>
                                    <Form
                                        {...SalespersonController.update.form(
                                            salesperson.id,
                                        )}
                                        options={{ preserveScroll: true }}
                                    >
                                        {({ processing }) => (
                                            <>
                                                <input
                                                    type="hidden"
                                                    name="is_active"
                                                    value={
                                                        salesperson.is_active
                                                            ? '0'
                                                            : '1'
                                                    }
                                                />
                                                <Button
                                                    type="submit"
                                                    variant="outline"
                                                    disabled={processing}
                                                >
                                                    {salesperson.is_active
                                                        ? 'Deactivate'
                                                        : 'Reactivate'}
                                                </Button>
                                            </>
                                        )}
                                    </Form>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </>
    );
}

Salespeople.layout = {
    breadcrumbs: [
        {
            title: 'Salespeople',
            href: salespeopleIndex(),
        },
    ],
};
