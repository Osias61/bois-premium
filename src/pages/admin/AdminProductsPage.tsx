import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, Edit2, Package, Plus, Search, Trash2 } from "lucide-react";
import { AdminLayout } from "@/pages/admin/AdminLayout";
import { ExcelImportPanel } from "@/components/features/ExcelImportPanel";
import { ProductFormModal } from "@/components/features/ProductFormModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, Skeleton } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { useToast } from "@/context/ToastContext";
import { formatPrice } from "@/lib/utils";
import {
  deleteProductAdmin,
  fetchAllProductsAdmin,
  isCompressedTableMissingOnSupabase,
  saveProductAdmin,
} from "@/services/shopService";
import type { Product, ProductInput } from "@/types";

export function AdminProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | "firewood" | "compressed">(
    "all",
  );
  const [compressedTableMissing, setCompressedTableMissing] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAllProductsAdmin();
      setProducts(data);
      setCompressedTableMissing(isCompressedTableMissingOnSupabase());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erreur lors du chargement des produits.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const isCompressed =
        p.productSource === "compressed" ||
        p.category.toLowerCase().includes("compress");
      if (categoryFilter === "firewood" && isCompressed) return false;
      if (categoryFilter === "compressed" && !isCompressed) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.logLength.toLowerCase().includes(q) ||
        p.essence.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter]);

  const handleSave = async (input: ProductInput, id?: string) => {
    await saveProductAdmin(input, id);
    showToast(id ? "Produit mis à jour." : "Produit ajouté au catalogue.");
    await loadProducts();
  };

  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(
      `Supprimer définitivement "${product.name}" du catalogue ?`,
    );
    if (!confirmed) return;

    try {
      await deleteProductAdmin(product.id, product.productSource ?? "firewood");
      showToast("Produit supprimé.");
      await loadProducts();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Impossible de supprimer le produit.",
        "error",
      );
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Gestion du catalogue produits
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Ajoutez vos produits manuellement ou importez votre fichier Excel / CSV.
            </p>
          </div>
          <Button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setIsModalOpen(true);
            }}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Ajouter un produit
          </Button>
        </div>

        {/* Alerte migration Supabase Bois compressé si table non encore appliquée */}
        {compressedTableMissing && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <p className="font-bold">
                Table Supabase <code>compressed_wood_products</code> non encore créée
              </p>
              <p className="mt-1 text-xs leading-relaxed">
                Les 4 gammes de bois compressé s&apos;affichent en mode secours local.
                Exécutez le fichier{" "}
                <code>supabase/migrations/003_compressed_wood_products.sql</code> dans
                votre Supabase Dashboard (SQL Editor) pour activer leur stockage en base et
                les commandes en direct.
              </p>
            </div>
          </div>
        )}

        {/* Bloc import Excel */}
        <ExcelImportPanel onImported={loadProducts} />

        {/* Liste des produits */}
        <Card className="p-4 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="mr-2 text-lg font-semibold text-foreground">
                Produits en base ({filtered.length})
              </h2>
              {(
                [
                  { key: "all", label: "Toutes" },
                  { key: "firewood", label: "Bois de chauffage" },
                  { key: "compressed", label: "Bois compressé" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setCategoryFilter(tab.key)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                    categoryFilter === tab.key
                      ? "bg-wood text-wood-foreground"
                      : "bg-secondary text-foreground hover:bg-muted"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute top-3.5 left-3 h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filtrer les produits..."
                aria-label="Filtrer les produits"
                className="pl-9"
              />
            </div>
          </div>

          <div className="mt-5">
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : error ? (
              <ErrorState message={error} onRetry={loadProducts} />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={<Package className="h-6 w-6" aria-hidden="true" />}
                title="Aucun produit trouvé"
                description="Importez un fichier Excel ou cliquez sur « Ajouter un produit » pour remplir votre boutique."
              />
            ) : (
              <>
                {/* Cartes produits mobile-first (< md) */}
                <div className="grid gap-3 md:hidden">
                  {filtered.map((product) => (
                    <div
                      key={product.id}
                      className="rounded-xl border border-border bg-background/60 p-3.5"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={product.imageUrl}
                          alt=""
                          className="h-14 w-14 shrink-0 rounded-lg bg-muted object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="line-clamp-2 text-sm font-bold text-foreground">
                              {product.name}
                            </p>
                            {product.isActive ? (
                              <Badge variant="success" className="shrink-0 text-[10px]">
                                Visible
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="shrink-0 text-[10px]">
                                Masqué
                              </Badge>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {product.category} • {product.logLength}
                            {product.volume ? ` • ${product.volume}` : ""}
                          </p>
                          <div className="mt-2 flex items-center justify-between text-xs">
                            <span className="text-sm font-extrabold text-wood">
                              {formatPrice(product.priceCents)}
                            </span>
                            <span className="font-semibold text-muted-foreground">
                              Stock : {product.stock}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border/70 pt-2.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="min-h-10 w-full"
                          onClick={() => {
                            setEditingProduct(product);
                            setIsModalOpen(true);
                          }}
                        >
                          <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Modifier
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(product)}
                          className="min-h-10 w-full border-destructive/40 text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Supprimer
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tableau complet desktop (>= md) */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="py-3 pr-4">Produit</th>
                      <th className="px-3 py-3">Format</th>
                      <th className="px-3 py-3">Prix</th>
                      <th className="px-3 py-3">Stock</th>
                      <th className="px-3 py-3">Statut</th>
                      <th className="py-3 pl-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filtered.map((product) => (
                      <tr key={product.id} className="hover:bg-muted/40">
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={product.imageUrl}
                              alt=""
                              className="h-11 w-11 shrink-0 rounded-lg object-cover bg-muted"
                            />
                            <div className="min-w-0">
                              <p className="line-clamp-1 font-semibold text-foreground">
                                {product.name}
                              </p>
                              <div className="mt-0.5 flex items-center gap-2">
                                <Badge variant="secondary" className="text-[10px]">
                                  {product.category}
                                </Badge>
                                <p className="line-clamp-1 text-xs text-muted-foreground">
                                  {product.essence}
                                </p>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-xs text-muted-foreground">
                          <div>{product.logLength}</div>
                          <div>{product.volume}</div>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap font-semibold">
                          {formatPrice(product.priceCents)}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">{product.stock}</td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          {product.isActive ? (
                            <Badge variant="success">Visible</Badge>
                          ) : (
                            <Badge variant="secondary">Masqué</Badge>
                          )}
                        </td>
                        <td className="py-3 pl-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`Modifier ${product.name}`}
                              onClick={() => {
                                setEditingProduct(product);
                                setIsModalOpen(true);
                              }}
                            >
                              <Edit2 className="h-4 w-4" aria-hidden="true" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`Supprimer ${product.name}`}
                              onClick={() => handleDelete(product)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            )}
          </div>
        </Card>
      </div>

      {isModalOpen && (
        <ProductFormModal
          product={editingProduct}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </AdminLayout>
  );
}
