import EditorJSComponent from "./editorjs-block";

export type EditorJSData = {
    time: number;
    blocks: Array<{ id?: string; type: string; data: any }>;
    version?: string;
};

type Props = {
    value: EditorJSData;
    onChange: (data: EditorJSData) => void;
    editorId: string;
    dataVersion?: string | number;
    placeholder?: string;
    readOnly?: boolean;
    className?: string;
};

export default function GenericEditor({
    value,
    onChange,
    editorId,
    dataVersion,
    placeholder = "Start writing…",
    readOnly = false,
    className,
}: Props) {
    return (
        <div className={className ?? "border rounded-lg overflow-hidden w-full"}>
            <EditorJSComponent
                initialData={value}
                dataVersion={dataVersion}
                onSave={onChange}
                placeholder={placeholder}
                editorId={editorId}
                readOnly={readOnly}
            />
        </div>
    );
}
