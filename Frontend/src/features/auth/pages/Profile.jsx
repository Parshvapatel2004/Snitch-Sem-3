import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useAuth } from "../hook/useAuth";

const EMPTY_ADDRESS = {
  fullName: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  pincode: "",
  isDefault: false,
};

function sanitizePhone(phone) {
  return String(phone || "")
    .replace(/[\s-]+/g, "")
    .trim();
}

function validateAddressFields(addr) {
  const fullName = String(addr.fullName || "").trim();
  const phone = sanitizePhone(addr.phone);
  const street = String(addr.street || "").trim();
  const city = String(addr.city || "").trim();
  const state = String(addr.state || "").trim();
  const pincode = String(addr.pincode || "").trim();

  if (!fullName) return { error: "Recipient full name is required." };
  if (!/^\d{10}$/.test(phone)) {
    return { error: "Address phone must be a valid 10-digit number." };
  }
  if (street.length < 5) {
    return { error: "Street address must be at least 5 characters." };
  }
  if (!city) return { error: "City is required." };
  if (!state) return { error: "State is required." };
  if (!/^\d{6}$/.test(pincode)) {
    return { error: "Pincode must be a valid 6-digit number." };
  }

  return {
    cleaned: {
      ...(addr._id ? { _id: addr._id } : {}),
      fullName,
      phone,
      street,
      city,
      state,
      pincode,
      isDefault: Boolean(addr.isDefault),
    },
  };
}

const Profile = () => {
  const user = useSelector((state) => state.auth.user);
  const { handleUpdateProfile } = useAuth();

  const [fullname, setFullname] = useState("");
  const [contact, setContact] = useState("");
  const [addresses, setAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState(EMPTY_ADDRESS);

  const [editingIndex, setEditingIndex] = useState(null);
  const [editAddress, setEditAddress] = useState(EMPTY_ADDRESS);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (user) {
      setFullname(user.fullname || "");
      setContact(user.contact || "");
      setAddresses(user.addresses || []);
    }
  }, [user]);

  const persistProfile = async (nextFullname, nextContact, nextAddresses) => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");
      const updatedUser = await handleUpdateProfile({
        fullname: nextFullname,
        contact: nextContact,
        addresses: nextAddresses,
      });
      setAddresses(updatedUser.addresses || nextAddresses);
      setSuccess("Profile updated successfully.");
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBasicInfo = async (e) => {
    e.preventDefault();
    if (!fullname.trim()) {
      setError("Full name is required.");
      return;
    }
    const normalizedContact = sanitizePhone(contact);
    if (normalizedContact && !/^\d{10}$/.test(normalizedContact)) {
      setError("Contact number must be a valid 10-digit number.");
      return;
    }
    await persistProfile(fullname.trim(), normalizedContact, addresses);
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    const { error: validationError, cleaned } =
      validateAddressFields(newAddress);
    if (validationError) {
      setError(validationError);
      return;
    }

    const shouldBeDefault = addresses.length === 0 || cleaned.isDefault;
    const updated = addresses.map((a) =>
      shouldBeDefault ? { ...a, isDefault: false } : a,
    );
    updated.push({
      ...cleaned,
      isDefault: shouldBeDefault,
    });

    const ok = await persistProfile(
      fullname.trim(),
      sanitizePhone(contact),
      updated,
    );
    if (ok) {
      setNewAddress(EMPTY_ADDRESS);
    }
  };

  const startEditingAddress = (index) => {
    const addr = addresses[index];
    setEditingIndex(index);
    setEditAddress({
      _id: addr._id,
      fullName: addr.fullName || "",
      phone: addr.phone || "",
      street: addr.street || "",
      city: addr.city || "",
      state: addr.state || "",
      pincode: addr.pincode || "",
      isDefault: Boolean(addr.isDefault),
    });
    setError("");
    setSuccess("");
  };

  const cancelEditingAddress = () => {
    setEditingIndex(null);
    setEditAddress(EMPTY_ADDRESS);
  };

  const handleSaveEditAddress = async (e) => {
    e.preventDefault();
    const { error: validationError, cleaned } =
      validateAddressFields(editAddress);
    if (validationError) {
      setError(validationError);
      return;
    }

    const updated = addresses.map((addr, i) => {
      if (i === editingIndex) {
        return {
          ...cleaned,
          isDefault: addr.isDefault || cleaned.isDefault,
        };
      }
      return cleaned.isDefault ? { ...addr, isDefault: false } : addr;
    });

    const ok = await persistProfile(
      fullname.trim(),
      sanitizePhone(contact),
      updated,
    );
    if (ok) {
      setEditingIndex(null);
      setEditAddress(EMPTY_ADDRESS);
    }
  };

  const handleSetDefault = async (index) => {
    const updated = addresses.map((addr, i) => ({
      ...addr,
      isDefault: i === index,
    }));
    await persistProfile(fullname.trim(), sanitizePhone(contact), updated);
  };

  const handleDeleteAddress = async (index) => {
    const updated = addresses.filter((_, i) => i !== index);
    if (updated.length > 0 && !updated.some((a) => a.isDefault)) {
      updated[0] = { ...updated[0], isDefault: true };
    }
    const ok = await persistProfile(
      fullname.trim(),
      sanitizePhone(contact),
      updated,
    );
    if (ok && editingIndex === index) {
      cancelEditingAddress();
    }
  };

  return (
    <div
      className="min-h-screen pb-24 selection:bg-[#C9A96E]/30"
      style={{
        backgroundColor: "#fbf9f6",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-16 pt-12 lg:pt-20 space-y-12">
        <div>
          <span
            className="text-[10px] uppercase tracking-[0.24em] font-medium block mb-3"
            style={{ color: "#C9A96E" }}
          >
            Client Account
          </span>
          <h1
            className="text-4xl lg:text-6xl font-light"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            Profile & Addresses
          </h1>
          <div
            className="mt-4 w-14 h-px"
            style={{ backgroundColor: "#C9A96E" }}
          />
        </div>

        {error && (
          <div
            className="px-4 py-3 text-xs border"
            style={{
              color: "#ba1a1a",
              backgroundColor: "rgba(186, 26, 26, 0.06)",
              borderColor: "rgba(186, 26, 26, 0.25)",
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            className="px-4 py-3 text-xs border"
            style={{
              color: "#5a4312",
              backgroundColor: "rgba(201, 169, 110, 0.14)",
              borderColor: "#C9A96E",
            }}
          >
            {success}
          </div>
        )}

        <form
          onSubmit={handleSaveBasicInfo}
          className="p-8 bg-[#ffffff] border border-[#e4e2df] space-y-6"
        >
          <h2
            className="text-2xl font-light"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            Personal Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                Email
              </label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full bg-transparent border-b border-[#e4e2df] py-2.5 text-sm text-[#7A6E63] cursor-not-allowed"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                Full Name *
              </label>
              <input
                type="text"
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
                required
                className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                Contact Number
              </label>
              <input
                type="tel"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="10-digit number"
                className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3 text-[10px] uppercase tracking-[0.22em] font-medium bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>

        <div className="space-y-6">
          <h2
            className="text-2xl font-light"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            Saved Shipping Addresses
          </h2>

          {addresses.length === 0 ? (
            <div className="p-8 bg-[#ffffff] border border-[#e4e2df] text-center">
              <p className="text-sm text-[#7A6E63]">
                No shipping addresses saved yet. Add one below for faster
                checkout.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {addresses.map((addr, idx) => (
                <div
                  key={addr._id || idx}
                  className="p-6 bg-[#ffffff] border flex flex-col justify-between gap-4"
                  style={{
                    borderColor: addr.isDefault ? "#C9A96E" : "#e4e2df",
                  }}
                >
                  {editingIndex === idx ? (
                    <form onSubmit={handleSaveEditAddress} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <input
                          type="text"
                          placeholder="Recipient Full Name *"
                          value={editAddress.fullName}
                          onChange={(e) =>
                            setEditAddress((p) => ({
                              ...p,
                              fullName: e.target.value,
                            }))
                          }
                          className="bg-transparent border-b border-[#d0c5b5] py-2 text-xs outline-none focus:border-[#C9A96E]"
                        />
                        <input
                          type="tel"
                          placeholder="10-digit Phone *"
                          value={editAddress.phone}
                          onChange={(e) =>
                            setEditAddress((p) => ({
                              ...p,
                              phone: e.target.value,
                            }))
                          }
                          className="bg-transparent border-b border-[#d0c5b5] py-2 text-xs outline-none focus:border-[#C9A96E]"
                        />
                        <input
                          type="text"
                          placeholder="Street / Apartment *"
                          value={editAddress.street}
                          onChange={(e) =>
                            setEditAddress((p) => ({
                              ...p,
                              street: e.target.value,
                            }))
                          }
                          className="sm:col-span-2 bg-transparent border-b border-[#d0c5b5] py-2 text-xs outline-none focus:border-[#C9A96E]"
                        />
                        <input
                          type="text"
                          placeholder="City *"
                          value={editAddress.city}
                          onChange={(e) =>
                            setEditAddress((p) => ({
                              ...p,
                              city: e.target.value,
                            }))
                          }
                          className="bg-transparent border-b border-[#d0c5b5] py-2 text-xs outline-none focus:border-[#C9A96E]"
                        />
                        <input
                          type="text"
                          placeholder="State *"
                          value={editAddress.state}
                          onChange={(e) =>
                            setEditAddress((p) => ({
                              ...p,
                              state: e.target.value,
                            }))
                          }
                          className="bg-transparent border-b border-[#d0c5b5] py-2 text-xs outline-none focus:border-[#C9A96E]"
                        />
                        <input
                          type="text"
                          placeholder="6-digit Pincode *"
                          value={editAddress.pincode}
                          onChange={(e) =>
                            setEditAddress((p) => ({
                              ...p,
                              pincode: e.target.value,
                            }))
                          }
                          className="bg-transparent border-b border-[#d0c5b5] py-2 text-xs outline-none focus:border-[#C9A96E]"
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={cancelEditingAddress}
                          className="px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] border border-[#e4e2df] text-[#7A6E63] hover:text-[#1b1c1a] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={saving}
                          className="px-4 py-1.5 text-[10px] uppercase tracking-[0.16em] bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {saving ? "Saving..." : "Save Changes"}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium text-[#1b1c1a]">
                            {addr.fullName}
                          </p>
                          {addr.isDefault && (
                            <span className="px-2.5 py-0.5 text-[9px] uppercase tracking-[0.16em] bg-[#f5f0e4] text-[#745a27] border border-[#C9A96E]">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#4d463a]">{addr.phone}</p>
                        <p className="text-xs text-[#7A6E63] leading-relaxed">
                          {addr.street}, {addr.city}, {addr.state} —{" "}
                          {addr.pincode}
                        </p>
                      </div>

                      <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-[#f5f3f0]">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleSetDefault(idx)}
                            className="px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] border border-[#e4e2df] text-[#4d463a] hover:border-[#C9A96E] cursor-pointer disabled:opacity-50"
                          >
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => startEditingAddress(idx)}
                          className="px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] border border-[#e4e2df] text-[#4d463a] hover:border-[#C9A96E] cursor-pointer disabled:opacity-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleDeleteAddress(idx)}
                          className="px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] border border-[#ba1a1a]/30 text-[#ba1a1a] hover:bg-[#ba1a1a] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                        >
                          Remove
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={handleAddAddress}
            className="p-8 bg-[#f5f3f0] border border-[#e4e2df] space-y-6"
          >
            <h3
              className="text-xl font-light"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#1b1c1a",
              }}
            >
              Add New Address
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input
                type="text"
                placeholder="Recipient Full Name *"
                value={newAddress.fullName}
                onChange={(e) =>
                  setNewAddress((p) => ({ ...p, fullName: e.target.value }))
                }
                className="bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
              />
              <input
                type="tel"
                placeholder="10-digit Phone Number *"
                value={newAddress.phone}
                onChange={(e) =>
                  setNewAddress((p) => ({ ...p, phone: e.target.value }))
                }
                className="bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
              />
              <input
                type="text"
                placeholder="Street / Apartment *"
                value={newAddress.street}
                onChange={(e) =>
                  setNewAddress((p) => ({ ...p, street: e.target.value }))
                }
                className="md:col-span-2 bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
              />
              <input
                type="text"
                placeholder="City *"
                value={newAddress.city}
                onChange={(e) =>
                  setNewAddress((p) => ({ ...p, city: e.target.value }))
                }
                className="bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
              />
              <input
                type="text"
                placeholder="State *"
                value={newAddress.state}
                onChange={(e) =>
                  setNewAddress((p) => ({ ...p, state: e.target.value }))
                }
                className="bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
              />
              <input
                type="text"
                placeholder="6-digit Pincode *"
                value={newAddress.pincode}
                onChange={(e) =>
                  setNewAddress((p) => ({ ...p, pincode: e.target.value }))
                }
                className="bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm outline-none focus:border-[#C9A96E]"
              />
              <label className="flex items-center gap-2.5 text-xs text-[#4d463a] cursor-pointer self-end pb-2">
                <input
                  type="checkbox"
                  checked={newAddress.isDefault}
                  onChange={(e) =>
                    setNewAddress((p) => ({
                      ...p,
                      isDefault: e.target.checked,
                    }))
                  }
                />
                <span>Set as default shipping address</span>
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-8 py-3 text-[10px] uppercase tracking-[0.22em] font-medium bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer disabled:opacity-50"
              >
                {saving ? "Saving..." : "Add Address"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
