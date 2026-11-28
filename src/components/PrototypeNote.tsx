// SOLO PROTOTIPO: no se porta a producción
const PrototypeNote = ({ text }: { text: string }) => (
  <aside className="my-2 shrink-0 rounded-md border border-dashed border-muted-foreground/40 px-3 py-2 text-center font-ui text-[10px] leading-4 text-muted-foreground">{text}</aside>
);
export default PrototypeNote;