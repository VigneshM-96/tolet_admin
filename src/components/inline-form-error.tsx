type InlineFormErrorProps = {
   message?: string;
};

export function InlineFormError({ message }: InlineFormErrorProps) {
   if (!message) return null;

   return (
      <span className="text-xs text-red-500 truncate max-w-[65%] italic">
         * {message}
      </span>
   );
}
