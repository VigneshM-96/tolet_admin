import { Label } from "@/components/ui/label";
import { useToast } from "@/utils/use-toast";
import React, { useRef, useState, type ChangeEvent } from "react";

interface ImageUploadFieldProps {
    label?: string;
    value?: File | null;
    defaultPreview?: string;
    disabled?: boolean;
    onChange?: (file: File | null) => void;
}

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png"] as const;
const ALLOWED_EXT = [".jpg", ".jpeg", ".png"] as const;

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
    label = "Image",
    value,
    defaultPreview,
    disabled = false,
    onChange,
}) => {
    const { toast } = useToast();

    const [preview, setPreview] = useState<string | null>(defaultPreview || null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const validateFile = (file: File): boolean => {
        if (!ALLOWED_TYPES.includes(file.type as any)) {
            toast({
                variant: "destructive",
                title: "Invalid file type",
                description: `Only ${ALLOWED_EXT.join(", ")} files are allowed.`,
            });
            return false;
        }
        return true;
    };
//kkfddk
    const handleFileSelect = () => {
        if (!disabled) fileInputRef.current?.click();
    };

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!validateFile(file)) {
            // reset the input so the same bad file can't be re-selected
            if (fileInputRef.current) fileInputRef.current.value = "";
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        setPreview(objectUrl);
        onChange?.(file);
    };

    // clean up object URL when component unmounts or file changes
    React.useEffect(() => {
        return () => {
            if (preview && preview.startsWith("blob:")) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    return (
        <div className="grid gap-2">
            {label && <Label>{label}</Label>}

            <div
                onClick={handleFileSelect}
                className={`cursor-pointer rounded-md border border-dashed border-gray-300 p-4 text-center transition-colors ${disabled
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:bg-gray-50"
                    }`}
            >
                {preview ? (
                    <div className="flex flex-col items-center">
                        <img
                            src={preview}
                            alt="Preview"
                            className="h-24 w-auto mb-2 rounded-md object-contain"
                        />
                        <p className="text-sm text-gray-700">
                            {value?.name ?? "Current image"}
                        </p>
                    </div>
                ) : (
                    <p className="text-gray-500">
                        Click to select an image (jpg, jpeg, png)
                    </p>
                )}
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept={ALLOWED_EXT.join(",")}
                className="hidden"
                onChange={handleFileChange}
                disabled={disabled}
            />
        </div>
    );
};