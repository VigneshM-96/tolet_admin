import React, { useState } from "react";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTrigger,
    DialogTitle,
} from "@/components/ui/dialog";
import { FileSpreadsheet } from "lucide-react";

export default function ExcelUploadModal({
    onSubmit,
}: {
    onSubmit?: (file: File) => void;
}) {
    const [open, setOpen] = useState(false);
    const [rows, setRows] = useState<any[][]>([]);
    const [file, setFile] = useState<File | null>(null);

    const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0];
        if (!selected) return;

        setFile(selected);

        const reader = new FileReader();
        reader.onload = evt => {
            const data = evt.target?.result;
            const wb = XLSX.read(data, { type: "array" });
            const ws = wb.Sheets[wb.SheetNames[0]];
            const json = XLSX.utils.sheet_to_json(ws, { header: 1 }) as any[][];
            setRows(json);
        };
        reader.readAsArrayBuffer(selected);
    };

    const handleImport = () => {
        if (file) onSubmit?.(file);
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-green-600 p-6">
                    <FileSpreadsheet className="mr-2" />
                    Excel Import
                </Button>
            </DialogTrigger>

            <DialogContent className="max-w-4xl">
                <DialogHeader>
                    <DialogTitle>Excel Import</DialogTitle>
                </DialogHeader>

                <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFile}
                    className="mt-2 text-sm border p-6 rounded-md bg-gray-50"
                />

                {/* Preview */}
                <div className="mt-4 max-h-80 overflow-auto border rounded-md">
                    {rows.length === 0 ? (
                        <div className="p-4 text-sm text-muted-foreground">
                            Upload an Excel file to preview its data.
                        </div>
                    ) : (
                        <table className="w-full text-xs border-collapse">
                            <tbody>
                                {rows.map((row, i) => (
                                    <tr key={i} className="odd:bg-muted/30">
                                        {row.map((cell, j) => (
                                            <td
                                                key={j}
                                                className="border px-2 py-1 whitespace-nowrap"
                                            >
                                                {String(cell ?? "")}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
                {file && (
                    <div className="flex justify-end">
                        <Button onClick={handleImport} className="bg-green-600 p-6">
                            Import File
                        </Button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
