// ============================================================
// Checkout Form — shipping address with Zod validation
// ============================================================
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { shippingAddressSchema, type ShippingAddressInput } from '../../lib/validators';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

interface CheckoutFormProps {
  onSubmit: (data: ShippingAddressInput) => Promise<void>;
  loading: boolean;
}

export function CheckoutForm({ onSubmit, loading }: CheckoutFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ShippingAddressInput>({
    resolver: zodResolver(shippingAddressSchema),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4" aria-label="Shipping address form">
      <Input
        label="Full Name"
        required
        placeholder="John Doe"
        {...register('name')}
        error={errors.name?.message}
      />
      <Input
        label="Address Line 1"
        required
        placeholder="123, Main Street"
        {...register('line1')}
        error={errors.line1?.message}
      />
      <Input
        label="Address Line 2"
        placeholder="Apartment, suite, etc. (optional)"
        {...register('line2')}
        error={errors.line2?.message}
      />
      <div className="grid grid-cols-2 gap-4">
        <Input label="City" required placeholder="Mumbai" {...register('city')} error={errors.city?.message} />
        <Input label="State" required placeholder="Maharashtra" {...register('state')} error={errors.state?.message} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Pincode" required placeholder="400001" {...register('pincode')} error={errors.pincode?.message} />
        <Input label="Phone" required placeholder="9876543210" type="tel" {...register('phone')} error={errors.phone?.message} />
      </div>

      {/* Payment method */}
      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
        <p className="text-sm font-semibold text-blue-800 mb-1">💰 Cash on Delivery</p>
        <p className="text-xs text-blue-600">Pay when your order arrives. No online payment required.</p>
      </div>

      <Button type="submit" loading={loading} className="w-full" aria-label="Place order">
        Place Order
      </Button>
    </form>
  );
}
