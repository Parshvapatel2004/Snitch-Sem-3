import React, { useEffect, useState } from "react";
import { fetchSellers, deleteSeller } from "../service/admin.api";

const AdminSellers = () => {
  const [sellers, setSellers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadSellers = async (query = "") => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchSellers(query);
      setSellers(data.sellers || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load sellers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSellers("");
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadSellers(search);
  };

  const handleDelete = async (seller) => {
    if (
      !window.confirm(
        `Delete seller "${seller.fullname}" (${seller.email}) and their products? This cannot be undone.`,
      )
    ) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      await deleteSeller(seller._id);
      setSellers((prev) => prev.filter((s) => s._id !== seller._id));
      setSuccess(`Seller "${seller.fullname}" deleted.`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete seller.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p
            className="text-[10px] uppercase tracking-[0.24em] font-medium mb-2"
            style={{ color: "#C9A96E" }}
          >
            Registered Sellers
          </p>
          <h1
            className="text-4xl font-light"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: "#1b1c1a",
            }}
          >
            Sellers
          </h1>
          <div
            className="mt-4 w-14 h-px"
            style={{ backgroundColor: "#C9A96E" }}
          />
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or store..."
            className="flex-1 md:w-64 px-4 py-2.5 text-xs bg-[#ffffff] border border-[#e4e2df] outline-none focus:border-[#C9A96E]"
          />
          <button
            type="submit"
            className="px-5 py-2.5 text-[10px] uppercase tracking-[0.2em] bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer"
          >
            Search
          </button>
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                loadSellers("");
              }}
              className="px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] border border-[#e4e2df] bg-[#ffffff] text-[#7A6E63] hover:text-[#1b1c1a] cursor-pointer"
            >
              Reset
            </button>
          )}
        </form>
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

      <div className="bg-[#ffffff] border border-[#e4e2df]">
        {loading ? (
          <div className="py-16 text-center">
            <p
              className="text-[10px] uppercase tracking-[0.22em] animate-pulse"
              style={{ color: "#B5ADA3" }}
            >
              Loading sellers...
            </p>
          </div>
        ) : sellers.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-[#7A6E63]">No sellers found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e4e2df] bg-[#f5f3f0]/60">
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Name
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Email
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Contact
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Store Name
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Store Address
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Bank Details
                  </th>
                  <th className="py-3.5 px-6 text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Products
                  </th>
                  <th className="py-3.5 px-6 text-right text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {sellers.map((seller) => (
                  <tr
                    key={seller._id}
                    className="border-b border-[#e4e2df] last:border-b-0"
                  >
                    <td className="py-4 px-6 text-xs font-medium text-[#1b1c1a]">
                      {seller.fullname}
                    </td>
                    <td className="py-4 px-6 text-xs text-[#4d463a]">
                      {seller.email}
                    </td>
                    <td className="py-4 px-6 text-xs text-[#7A6E63]">
                      {seller.contact || "—"}
                    </td>
                    <td className="py-4 px-6 text-xs text-[#1b1c1a]">
                      {seller.storeName || "—"}
                    </td>
                    <td className="py-4 px-6 text-xs text-[#7A6E63] max-w-xs truncate">
                      {seller.storeAddress || "—"}
                    </td>
                    <td className="py-4 px-6 text-xs text-[#4d463a]">
                      {(() => {
                        const bd = seller.bankDetails;
                        if (!bd) return "—";
                        if (typeof bd === "string") return bd || "—";
                        const hasAny = bd.bankName || bd.bankNumber || bd.ifscCode;
                        if (!hasAny) return "—";
                        return (
                          <div className="space-y-0.5">
                            {bd.bankName && (
                              <p className="font-medium text-[#1b1c1a]">
                                {bd.bankName}
                              </p>
                            )}
                            {bd.bankNumber && (
                              <p className="text-[11px] text-[#7A6E63]">
                                A/C: {bd.bankNumber}
                              </p>
                            )}
                            {bd.ifscCode && (
                              <p className="text-[11px] font-mono text-[#7A6E63]">
                                IFSC: {bd.ifscCode}
                              </p>
                            )}
                          </div>
                        );
                      })()}
                    </td>
                    <td className="py-4 px-6 text-xs font-medium text-[#745a27]">
                      {seller.productCount ?? 0}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(seller)}
                        className="px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] border border-[#ba1a1a]/30 text-[#ba1a1a] hover:bg-[#ba1a1a] hover:text-white transition-colors cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSellers;
