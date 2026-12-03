"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { MapPin, Plus, Trash2, Pencil, X } from "lucide-react";
import Protected from "@/components/Protected";
import { Field, Btn } from "@/components/UI";
import { PageLoader } from "@/components/Loader";
import { addressesApi, apiErrorMessage } from "@/lib/api";
import { addressSchema } from "@/lib/schemas";
import type { Address } from "@/lib/types";

type AddressForm = { details: string; city: string; phone: string };

function AddressesContent() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddressForm>({ resolver: zodResolver(addressSchema) });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await addressesApi.get();
      setAddresses(res.data?.data ?? []);
    } catch {
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onSubmit = async (data: AddressForm) => {
    setError("");
    try {
      if (editing) {
        const res = await addressesApi.update(editing._id, data);
        setAddresses(res.data?.data ?? []);
        toast.success("Address updated");
      } else {
        const res = await addressesApi.add(data);
        setAddresses(res.data?.data ?? []);
        localStorage.setItem("phone", data.phone);
        toast.success("Address added");
      }
      closeForm();
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to save address"));
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
    reset();
    setError("");
  };

  const openEdit = (a: Address) => {
    setEditing(a);
    setShowForm(true);
    reset({ details: a.details, city: a.city, phone: a.phone });
  };

  const remove = async (id: string) => {
    try {
      const res = await addressesApi.remove(id);
      setAddresses(res.data?.data ?? []);
      toast.success("Address removed");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to remove address"));
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <MapPin size={22} />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">My Addresses</h1>
            <p className="text-sm text-slate-500">Manage your shipping addresses</p>
          </div>
        </div>
        {!showForm && (
          <Btn onClick={() => setShowForm(true)}>
            <Plus size={15} /> Add Address
          </Btn>
        )}
      </div>

      {showForm && (
        <div className="mb-8 animate-fade-up rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">{editing ? "Edit Address" : "New Address"}</h2>
            <button onClick={closeForm} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100" aria-label="Close">
              <X size={16} />
            </button>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</div>}
            <Field label="Address details" placeholder="Street, building, apartment..." error={errors.details?.message} {...register("details")} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="City" placeholder="Cairo" error={errors.city?.message} {...register("city")} />
              <Field label="Phone" type="tel" placeholder="01xxxxxxxxx" error={errors.phone?.message} {...register("phone")} />
            </div>
            <div className="flex gap-3">
              <Btn type="submit" loading={isSubmitting}>
                {editing ? "Save Changes" : "Add Address"}
              </Btn>
              <Btn type="button" variant="ghost" onClick={closeForm}>
                Cancel
              </Btn>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <PageLoader />
      ) : addresses.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-20 text-center">
          <MapPin size={44} className="mx-auto text-slate-300" />
          <p className="mt-4 font-bold text-slate-700">No addresses saved</p>
          <p className="mt-1 text-sm text-slate-500">Add an address to speed up checkout.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => (
            <div key={a._id} className="animate-fade-up rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                    <MapPin size={17} />
                  </span>
                  <div>
                    <p className="font-bold text-slate-800">{a.city}</p>
                    <p className="mt-0.5 text-sm text-slate-500">{a.details}</p>
                    <p className="mt-1 text-xs font-medium text-slate-400">{a.phone}</p>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                <button onClick={() => openEdit(a)} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-brand-600">
                  <Pencil size={13} /> Edit
                </button>
                <button onClick={() => remove(a._id)} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-red-50 hover:text-red-500">
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AddressesPage() {
  return (
    <Protected>
      <AddressesContent />
    </Protected>
  );
}
