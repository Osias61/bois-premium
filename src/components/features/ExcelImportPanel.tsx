import { useRef, useState, type ChangeEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Sparkles,
  Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/context/ToastContext";
import { downloadExcelTemplate, parseProductsSpreadsheet } from "@/lib/excelParser";
import { formatPrice } from "@/lib/utils";
import { bulkUpsertProductsAdmin, seedInitialCatalogAdmin } from "@/services/shopService";
import type { ExcelImportRowResult, ProductInput } from "@/types";

export function ExcelImportPanel({ onImported }: { onImported: () => void }) {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<ExcelImportRowResult[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  const validProducts = rows
    .map((r) => r.product)
    .filter((p): p is ProductInput => p !== null);
  const invalidRows = rows.filter((r) => r.errors.length > 0);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setParseError(null);
    setFileName(file.name);
    try {
      const parsed = await parseProductsSpreadsheet(file);
      setRows(parsed);
    } catch (err) {
      setRows([]);
      setParseError(
        err instanceof Error
          ? err.message
          : "Impossible de lire ce fichier Excel ou CSV.",
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleConfirmImport = async () => {
    if (validProducts.length === 0) return;
    setIsImporting(true);
    try {
      const count = await bulkUpsertProductsAdmin(validProducts);
      showToast(`${count} produit(s) importé(s) ou mis à jour avec succès.`);
      setRows([]);
      setFileName(null);
      onImported();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Erreur pendant l'importation.",
        "error",
      );
    } finally {
      setIsImporting(false);
    }
  };

  const handleSeedInitial = async () => {
    setIsSeeding(true);
    try {
      const count = await seedInitialCatalogAdmin();
      showToast(`${count} produits du catalogue initial importés.`);
      onImported();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Erreur lors de l'initialisation.",
        "error",
      );
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <FileSpreadsheet className="h-5 w-5 text-primary" aria-hidden="true" />
            Import en masse (Excel / CSV)
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Importez votre fichier <code>.xlsx</code>, <code>.xls</code> ou <code>.csv</code>{" "}
            (compatible directement avec votre fichier <code>bois_avenue_catalogue_propre.csv</code>).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={downloadExcelTemplate}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Modèle Excel
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            isLoading={isSeeding}
            onClick={handleSeedInitial}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Importer les 9 produits initiaux
          </Button>
        </div>
      </div>

      {/* Zone de sélection de fichier */}
      <div className="mt-4 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-secondary/25 px-4 py-6 text-center">
        <Upload className="h-7 w-7 text-primary" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-foreground">
          Sélectionnez un fichier Excel (.xlsx, .xls) ou CSV
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Les produits existants avec le même slug seront mis à jour automatiquement.
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileChange}
          aria-label="Choisir un fichier Excel ou CSV à importer"
          className="mt-4 block w-full max-w-xs text-xs text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-4 file:py-2 file:text-xs file:font-semibold file:text-primary-foreground hover:file:bg-primary/90"
        />
      </div>

      {parseError && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-lg border border-destructive/40 bg-red-50 p-3 text-sm text-destructive"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {parseError}
        </div>
      )}

      {/* Aperçu avant import */}
      {rows.length > 0 && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-semibold text-foreground">Fichier : {fileName}</span>
              <Badge variant="success">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {validProducts.length} valide(s)
              </Badge>
              {invalidRows.length > 0 && (
                <Badge variant="destructive">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  {invalidRows.length} erreur(s)
                </Badge>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setRows([]);
                  setFileName(null);
                }}
              >
                Annuler
              </Button>
              <Button
                type="button"
                size="sm"
                isLoading={isImporting}
                disabled={validProducts.length === 0}
                onClick={handleConfirmImport}
              >
                Importer {validProducts.length} produit(s)
              </Button>
            </div>
          </div>

          <div className="max-h-72 overflow-auto rounded-lg border border-border">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-muted text-muted-foreground">
                <tr>
                  <th className="px-3 py-2">Ligne</th>
                  <th className="px-3 py-2">Produit</th>
                  <th className="px-3 py-2">Longueur</th>
                  <th className="px-3 py-2">Prix</th>
                  <th className="px-3 py-2">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-card">
                {rows.map((r) => (
                  <tr key={r.rowNumber}>
                    <td className="px-3 py-2 text-muted-foreground">{r.rowNumber}</td>
                    <td className="px-3 py-2 font-medium text-foreground">{r.rawName}</td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {r.product?.logLength ?? "—"}
                    </td>
                    <td className="px-3 py-2 font-medium">
                      {r.product ? formatPrice(r.product.priceCents) : "—"}
                    </td>
                    <td className="px-3 py-2">
                      {r.errors.length === 0 ? (
                        <span className="font-medium text-emerald-700">Prêt</span>
                      ) : (
                        <span className="font-medium text-destructive">
                          {r.errors.join(", ")}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  );
}
