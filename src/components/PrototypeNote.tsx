// SOLO PROTOTIPO: no se porta a producción
const PrototypeNote = ({ text }: { text: string }) => (
  <aside className="my-2 shrink-0 rounded-md border border-dashed border-km0-blue-700/40 bg-km0-blue-700/5 px-3 py-2 text-center font-ui text-xs font-bold leading-4 text-km0-blue-800">{text}</aside>
);
export default PrototypeNote;