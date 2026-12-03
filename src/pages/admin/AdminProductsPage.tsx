import { useCallback, useEffect, useMemo, useState } from "react";
import { Edit2, Package, Plus, Search, Trash2 } from "lucide-react";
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
  saveProductAdmin,
} from "@/services/shopService";
import type { Product, ProductInput } from "@/types";

export function AdminProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAllProductsAdmin();
      setProducts(data);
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
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.logLength.toLowerCase().includes(q) ||
        p.essence.toLowerCase().includes(q),
    );
  }, [products, search]);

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
      await deleteProductAdmin(product.id);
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
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Ajouter un produit
          </Button>
        </div>

        {/* Bloc import Excel */}
        <ExcelImportPanel onImported={loadProducts} />

        {/* Liste des produits */}
        <Card className="p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <h2 className="text-lg font-semibold text-foreground">
              Produits en base ({filtered.length})
            </h2>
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
              <div className="overflow-x-auto">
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
                              <p className="font-semibold text-foreground line-clamp-1">
                                {product.name}
                              </p>
                              <p className="text-xs text-muted-foreground line-clamp-1">
                                {product.essence}
                              </p>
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
