import { CartView } from "@/components/store/cart-view";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cart" };

export default async function CartPage() {
  const { currency } = await getSettings();
  return (
    <div className="wrap py-10">
      <h1 className="page-title">Your cart</h1>
      <CartView currency={currency} />
    </div>
  );
}
