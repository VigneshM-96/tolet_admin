import * as React from "react";
import { Button } from "@/components/ui/button";
import {
   Dialog,
   DialogContent,
   DialogHeader,
   DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, User, Calendar, MessageSquare } from "lucide-react";
import { useGetAdminContactUsByIdQuery } from "@/redux/store/endpoints/contactEndpoints";

type ViewContactModalProps = {
   open: boolean;
   onOpenChange: (open: boolean) => void;
   id: string;
   onReplySubmit?: (reply_msg: string) => Promise<void>;
};

const InfoRow = ({
   icon: Icon,
   label,
   value,
}: {
   icon: React.ElementType;
   label: string;
   value: string | undefined;
}) => (
   <div className="flex items-center gap-3">
      <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
      <div className="text-sm text-muted-foreground w-20">{label}</div>
      <div className="text-sm font-medium">{value || "—"}</div>
   </div>
);

export function ViewContactModal({
   open,
   onOpenChange,
   id,
   onReplySubmit,
}: ViewContactModalProps) {
   const { data: res, isFetching, isError } = useGetAdminContactUsByIdQuery(
      { id },
      { skip: !open || !id }
   );

   const item = res?.data;
   const [reply, setReply] = React.useState("");
   const [editing, setEditing] = React.useState(false);
   const [saving, setSaving] = React.useState(false);

   React.useEffect(() => {
      if (item) {
         setReply(item.reply_msg ?? "");
         if (!item.is_replied) setEditing(true);
      }
   }, [item]);

   const handleSave = async () => {
      if (!onReplySubmit) return;
      setSaving(true);
      await onReplySubmit(reply.trim());
      setSaving(false);
      setEditing(false);
   };

   const handleCancel = () => {
      setReply(item?.reply_msg ?? "");
      setEditing(false);
   };

   return (
      <Dialog open={open} onOpenChange={onOpenChange}>
         <DialogContent className="sm:max-w-2xl rounded-2xl p-0 overflow-hidden">
            <DialogHeader className="bg-muted/40 px-6 py-4 border-b">
               <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                     <DialogTitle className="text-lg">Contact Inquiry</DialogTitle>
                     <p className="text-sm text-muted-foreground truncate max-w-md">
                        {item?.subject || "—"}
                     </p>
                  </div>
                  {item && (
                     <Badge variant={item.is_replied ? "default" : "secondary"}>
                        {item.is_replied ? "Replied" : "Pending"}
                     </Badge>
                  )}
               </div>
            </DialogHeader>

            <div className="px-6 py-6 space-y-6 max-h-[65vh] overflow-y-auto">
               {isFetching && (
                  <div className="text-center text-muted-foreground py-8">Loading...</div>
               )}

               {isError && (
                  <div className="text-center text-destructive py-8">Failed to load.</div>
               )}

               {item && !isFetching && (
                  <>
                     <section className="space-y-4">
                        <h3 className="text-sm font-semibold flex items-center gap-2">
                           <User className="h-4 w-4" />
                           Contact Details
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <InfoRow icon={User} label="Name" value={`${item.first_name} ${item.last_name}`} />
                           <InfoRow icon={Mail} label="Email" value={item.email} />
                           <InfoRow icon={Phone} label="Phone" value={item.phone} />
                           <InfoRow icon={Calendar} label="ID" value={item.id} />
                        </div>
                     </section>

                     <section className="space-y-3">
                        <h3 className="text-sm font-semibold flex items-center gap-2">
                           <MessageSquare className="h-4 w-4" />
                           Message
                        </h3>
                        <div className="bg-muted/30 rounded-lg p-4 text-sm leading-relaxed whitespace-pre-wrap">
                           {item.message}
                        </div>
                     </section>

                     <section className="space-y-3">
                        <h3 className="text-sm font-semibold">Reply</h3>
                        {editing ? (
                           <div className="space-y-4">
                              <Textarea
                                 rows={6}
                                 value={reply}
                                 onChange={(e) => setReply(e.target.value)}
                                 placeholder="Write your reply (leave empty to clear)"
                                 className="resize-none"
                                 autoFocus
                              />
                              <div className="flex justify-end gap-2">
                                 <Button variant="outline" size="sm" onClick={handleCancel} disabled={saving}>
                                    Cancel
                                 </Button>
                                 <Button size="sm" onClick={handleSave} disabled={saving}>
                                    {saving ? "Saving..." : "Save"}
                                 </Button>
                              </div>
                           </div>
                        ) : (
                           <div className="space-y-3">
                              <div className="bg-muted/30 rounded-lg p-4 text-sm leading-relaxed whitespace-pre-wrap min-h-20">
                                 {item.reply_msg || "No reply yet"}
                              </div>
                              {onReplySubmit && (
                                 <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
                                    Edit Reply
                                 </Button>
                              )}
                           </div>
                        )}
                     </section>

                     <div className="pt-4 border-t text-xs text-muted-foreground flex flex-col sm:flex-row justify-between gap-2">
                        <span>Received: {new Date(item.created_at).toLocaleString()}</span>
                        <span>Updated: {new Date(item.updated_at).toLocaleString()}</span>
                     </div>
                  </>
               )}
            </div>

            <div className="border-t bg-muted/30 px-4 sm:px-6 py-4 flex flex-col-reverse sm:flex-row justify-between items-stretch sm:items-center gap-2">
               {!item?.is_replied && onReplySubmit && !editing && (
                  <Button size="sm" onClick={() => setEditing(true)} className="w-full sm:w-auto">
                     Reply Now
                  </Button>
               )}
               <Button variant="secondary" onClick={() => onOpenChange(false)} className="w-full sm:w-auto sm:ml-auto">
                  Close
               </Button>
            </div>
         </DialogContent>
      </Dialog>
   );
}