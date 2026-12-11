import { Form, Head } from '@inertiajs/react';
import BuffetPriceRateController from '@/actions/App/Http/Controllers/BuffetPriceRateController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index as buffetPricesIndex } from '@/routes/buffet-prices';

type PriceCategory = 'early_bird' | 'normal' | 'walk_in';

type PriceRate = {
    adult_price: string | null;
    children_price: string | null;
};

type PageProps = {
    rates: Record<PriceCategory, PriceRate>;
};

const categoryLabels: Record<PriceCategory, string> = {
    early_bird: 'Early Bird',
    normal: 'Normal',
    walk_in: 'Walk-in',
};
const priceCategories: PriceCategory[] = ['early_bird', 'normal', 'walk_in'];

export default function BuffetPrices({ rates }: PageProps) {
    return (
        <>
            <Head title="Buffet Prices" />

            <main className="space-y-8 p-4 md:p-8">
                <Heading
                    title="Buffet Prices"
                    description="Set the default adult and children prices for fixed price categories. Updating these defaults will not change existing bookings."
                />

                <div className="grid gap-5 lg:grid-cols-3">
                    {priceCategories.map((category) => (
                        <section
                            key={category}
                            className="rounded-xl border bg-card p-6 shadow-sm"
                        >
                            <Heading
                                /*variant="small"
                                /*title={categoryLabels[category]}*/
                                /*description="Defaults are editable on each booking."*/
                            />

                            <Form
                                {...BuffetPriceRateController.update.form(
                                    category,
                                )}
                                options={{ preserveScroll: true }}
                                className="mt-5 space-y-4"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="grid gap-2">
                                            <Label
                                                htmlFor={`${category}_adult_price`}
                                            >
                                                Adult price (RM)
                                            </Label>
                                            <Input
                                                id={`${category}_adult_price`}
                                                name="adult_price"
                                                type="number"
                                                min={0}
                                                max={99999999.99}
                                                step="0.01"
                                                defaultValue={
                                                    rates[category]
                                                        .adult_price ?? ''
                                                }
                                                placeholder="Not set"
                                            />
                                            <InputError
                                                message={errors.adult_price}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label
                                                htmlFor={`${category}_children_price`}
                                            >
                                                Children price (RM)
                                            </Label>
                                            <Input
                                                id={`${category}_children_price`}
                                                name="children_price"
                                                type="number"
                                                min={0}
                                                max={99999999.99}
                                                step="0.01"
                                                defaultValue={
                                                    rates[category]
                                                        .children_price ?? ''
                                                }
                                                placeholder="Not set"
                                            />
                                            <InputError
                                                message={errors.children_price}
                                            />
                                        </div>

                                        <Button
                                            type="submit"
                                            disabled={processing}
                                        >
                                            Save prices
                                        </Button>
                                    </>
                                )}
                            </Form>
                        </section>
                    ))}
                </div>
            </main>
        </>
    );
}

BuffetPrices.layout = {
    breadcrumbs: [
        {
            title: 'Buffet Prices',
            href: buffetPricesIndex(),
        },
    ],
};
