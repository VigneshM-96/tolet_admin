// import { EditorJsPreview } from "@/components/editor-preview";
// import EditorSkeleton from "@/components/editor-skeleton";
// import GenericEditor from "@/components/generic-editor";
// import { InlineError } from "@/components/inline-error";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { useEditorJsValue } from "@/hooks/use-editorjs";
// import { useCreateOrUpdateContactMutation } from "@/redux/store/endpoints/contactEndpoints";
// import { useGetContactInfoQuery } from "@/redux/store/endpoints/public/generalEndpoints";
// import { showSubmittedData } from "@/utils/show-submitted-data";
// import * as React from "react";

// type EditorOutput = { time: number; blocks: any[]; version?: string };

// const toEditorOutput = (input: unknown): EditorOutput => {
//     if (typeof input === "string") {
//         try {
//             return toEditorOutput(JSON.parse(input));
//         } catch {
//             return { time: Date.now(), blocks: [] };
//         }
//     }
//     if (input && typeof input === "object") {
//         const o = input as any;
//         return {
//             time: typeof o.time === "number" ? o.time : Date.now(),
//             blocks: Array.isArray(o.blocks) ? o.blocks : [],
//             version: typeof o.version === "string" ? o.version : undefined,
//         };
//     }
//     return { time: Date.now(), blocks: [] };
// };

// export default function PrivacyEditor({ id }: { id?: string }) {
//     const { data, isLoading, isFetching, isError, refetch } = useGetContactInfoQuery();
//     const [mutate, { isLoading: isSaving }] = useCreateOrUpdateContactMutation();
//     const record = data?.data;
//     const recordId = record?._id ?? "privacy-editor-new";
//     const dataVersion = record ? `${record._id}:${record.updatedAt}` : "new";
//     const [title, setTitle] = React.useState("");
//     const { value: editorData, setValue: setEditorData, toJson } = useEditorJsValue();

//     React.useEffect(() => {
//         const record = data?.data;
//         if (!record) return;
//         setTitle(record.title ?? "");
//         setEditorData(toEditorOutput(record.desc));
//     }, [data?.data, setEditorData]);

//     const loading = isLoading || isFetching;

//     const handleSave = async () => {
//         try {
//             const descString = typeof toJson === "function" ? toJson() : JSON.stringify(editorData);
//             await mutate({ title: title.trim(), desc: descString }).unwrap();
//             showSubmittedData("Saved successfully", "success");
//             if (id) await refetch();
//         } catch {
//             showSubmittedData("Save failed", "error");
//         }
//     };

//     React.useEffect(() => {
//         const onKey = (e: KeyboardEvent) => {
//             if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
//                 e.preventDefault();
//                 if (!isSaving && title.trim()) void handleSave();
//             }
//         };
//         window.addEventListener("keydown", onKey);
//         return () => window.removeEventListener("keydown", onKey);
//     }, [isSaving, title]);

//     if (loading) return <EditorSkeleton />;
//     if (isError && id) return <InlineError onRetry={() => refetch()} />;


//     return (
//         <div className="w-full">
//             <div className="w-full px-1 py-3 flex items-center gap-3">
//                 <Input
//                     placeholder="Enter title…"
//                     value={title}
//                     onChange={(e) => setTitle(e.target.value)}
//                     disabled={isSaving}
//                     className="h-10 w-full"
//                 />
//                 <div className="ml-auto flex items-center gap-2">
//                     <Button
//                         variant="outline"
//                         onClick={() => setEditorData({ time: Date.now(), blocks: [] })}
//                         disabled={isSaving}
//                     >
//                         Clear
//                     </Button>
//                     <Button onClick={handleSave} disabled={isSaving || !title.trim()}>
//                         {isSaving ? "Saving…" : "Save"}
//                     </Button>
//                 </div>
//             </div>

//             <div className="w-full">
//                 <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-6 w-full">
//                     <section className="lg:col-span-7 xl:col-span-6 space-y-4 w-full">
//                         <GenericEditor
//                             key={recordId}
//                             value={editorData}
//                             onChange={setEditorData}
//                             editorId="editorjs"
//                             dataVersion={dataVersion}
//                             placeholder="Write your privacy policy…"
//                             className="border rounded-lg min-h-[60vh] overflow-visible w-full"
//                         />
//                     </section>

//                     <aside className="lg:col-span-5 xl:col-span-6 h-full">
//                         <div className="lg:sticky lg:top-20 space-y-3">
//                             <Card>
//                                 <CardHeader>
//                                     <CardTitle className="text-base">Preview</CardTitle>
//                                 </CardHeader>
//                                 <CardContent className="space-y-4">
//                                     <h1 className="text-2xl font-semibold break-words">{title || "Untitled"}</h1>
//                                     <EditorJsPreview blocks={editorData?.blocks ?? []} />
//                                 </CardContent>
//                             </Card>
//                         </div>
//                     </aside>
//                 </div>
//             </div>
//         </div>
//     );
// }
