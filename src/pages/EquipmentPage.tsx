import { useState } from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { type EquipmentProduct } from '../data/companyData';
import { useOrderCart } from '../context/OrderCartContext';
import { useFirebase } from '../context/FirebaseContext';
import { useBookingModal } from '../context/BookingModalContext';
import { SmartImage } from '../components/SmartImage';
import { soundEngine } from '../utils/soundEngine';

const CATEGORIES = ['All', 'Solar Panels', 'Inverters', 'Batteries', 'Mounting & Protection'] as const;

export function EquipmentPage() {
  const [category, setCategory] = useState<string>('All');
  const { equipment, siteContent } = useFirebase();
  const { openBookingModal } = useBookingModal();
  const { items, addItem, updateQty, removeItem, totalPkr, totalItems } = useOrderCart();

  const filtered =
    category === 'All'
      ? equipment
      : equipment.filter((p) => p.category === category);

  const getCartQty = (productId: string) =>
    items.find((i) => i.product.id === productId)?.quantity || 0;

  const whatsappHref = `https://wa.me/${siteContent.whatsappDigits || '923422900942'}`;

  const whatsappOrderText = encodeURIComponent(
    `Assalam-o-Alaikum ${siteContent.companyName}!\nI would like to order the following solar equipment:\n` +
      items
        .map(
          (i) =>
            `• ${i.product.name} × ${i.quantity} (Est. PKR ${(i.product.pricePkr * i.quantity).toLocaleString()})`
        )
        .join('\n') +
      `\nTotal Estimated Value: PKR ${totalPkr.toLocaleString()}\nPlease confirm availability & pickup/delivery.`
  );

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Header Banner */}
      <section className="bg-[#061830] text-white py-12 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#F0AC00] tracking-wide mb-2">
              {siteContent.pageExtras.equipmentPageKicker}
            </p>
            <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">
              {siteContent.equipmentPageTitle}
            </h1>
            <p className="mt-2 text-sm text-slate-300 max-w-2xl">
              {siteContent.equipmentPageSubtext}
            </p>
          </div>
          <p className="text-xs text-slate-300 font-mono">
            Showroom: {siteContent.address}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Product Catalog Column */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-200/70 p-1.5 rounded-xl w-fit">
            {CATEGORIES.map((cat, idx) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  soundEngine.playKeyClick(idx);
                  setCategory(cat);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  category === cat
                    ? 'bg-white text-[#0057A8] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {filtered.map((product: EquipmentProduct) => {
              const qty = getCartQty(product.id);
              return (
                <div
                  key={product.id}
                  className="rounded-2xl bg-white border border-slate-200 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] bg-slate-200 overflow-hidden">
                      <SmartImage
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>{product.category}</span>
                        <span className="font-mono text-[#0057A8] font-medium">
                          {product.warranty}
                        </span>
                      </div>
                      <h2 className="text-lg font-display font-bold text-slate-900 mt-1">
                        {product.name}
                      </h2>
                      <p className="text-xs font-mono text-slate-600 mt-1">
                        {product.specHighlight}
                      </p>
                      <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-lg font-bold text-[#0057A8] tabular-nums">
                        PKR {product.pricePkr.toLocaleString()}
                      </p>
                      <p className="text-[11px] text-slate-500">{product.unitLabel}</p>
                    </div>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => addItem(product, 1)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add to Order
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateQty(product.id, qty - 1)}
                          aria-label={`Decrease ${product.name} quantity`}
                          className="w-8 h-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center font-mono text-sm font-bold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(product.id, qty + 1)}
                          aria-label={`Increase ${product.name} quantity`}
                          className="w-8 h-8 rounded-lg bg-[#F0AC00] hover:bg-[#D99500] text-[#061830] flex items-center justify-center"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sticky Order & Quote Cart Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#0057A8]" />
              <h2 className="text-base font-display font-bold text-slate-900">
                Equipment Order List
              </h2>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
              {totalItems} items
            </span>
          </div>

          {items.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm text-slate-500">Your order list is empty.</p>
              <p className="text-xs text-slate-400">
                Add panels, inverters, batteries, or mounting kits to build an instant BoQ quote.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.product.id}
                  className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {item.product.name}
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                      {item.quantity} × PKR {item.product.pricePkr.toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs font-bold text-[#0057A8] tabular-nums">
                      {(item.product.pricePkr * item.quantity).toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.product.id)}
                      aria-label={`Remove ${item.product.name}`}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between">
                <span className="text-xs font-semibold text-slate-600">Estimated Total</span>
                <span className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                  PKR {totalPkr.toLocaleString()}
                </span>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSuccessChime();
                    openBookingModal({ serviceType: 'Equipment Purchase Order' });
                  }}
                  className="block w-full text-center px-4 py-3 rounded-xl bg-[#0057A8] hover:bg-[#004487] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Proceed to Order & Pickup Booking
                </button>
                <a
                  href={`${whatsappHref}?text=${whatsappOrderText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => soundEngine.playKeyClick(8)}
                  className="flex items-center justify-center gap-1.5 w-full px-4 py-3 rounded-xl bg-[#F0AC00] hover:bg-[#D99500] text-[#061830] text-xs font-bold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Order via WhatsApp
                </a>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
