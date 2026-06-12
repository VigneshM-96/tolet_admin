import type { ContactUsItem } from "@/common/contact.interface";
import { Button } from "@/components/ui/button";
import {
   Dialog,
   DialogContent,
   DialogFooter,
   DialogHeader,
   DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from "react";

type ReplyContactModalProps = {
   open: boolean;
   onOpenChange: (open: boolean) => void;
   contact: ContactUsItem;
   onSubmit: (reply_msg: string) => Promise<void>;
};

export function ReplyContactModal({
   open,
   onOpenChange,
   contact,
   onSubmit,
}: ReplyContactModalProps) {
   const [reply, setReply] = useState(contact.reply_msg ?? "");
   const [loading, setLoading] = useState(false);

   useEffect(() => {
      if (open) setReply(contact.reply_msg ?? "");
   }, [open, contact.id, contact.reply_msg]);

   const handleSave = async () => {
      setLoading(true);
      await onSubmit(reply); 
      setLoading(false);
   };

   return (
      <Dialog open={open} onOpenChange={onOpenChange}>
         <DialogContent className="sm:max-w-lg rounded-2xl">
            <DialogHeader>
               <DialogTitle>Reply</DialogTitle>
            </DialogHeader>

            <div className="text-sm text-muted-foreground space-y-1">
               <div>
                  <span className="font-medium text-foreground">From:</span>{" "}
                  {contact.first_name} {contact.last_name} ({contact.email})
               </div>
               <div>
                  <span className="font-medium text-foreground">Subject:</span> {contact.subject}
               </div>
            </div>

            <Textarea
               rows={6}
               placeholder="Write reply... (can be empty)"
               value={reply}
               onChange={(e) => setReply(e.target.value)}
            />

            <DialogFooter className="flex justify-end gap-2 pt-2">
               <Button variant="outline" type="button" onClick={() => onOpenChange(false)} disabled={loading}>
                  Cancel
               </Button>
               <Button type="button" onClick={handleSave} disabled={loading}>
                  Save Reply
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
