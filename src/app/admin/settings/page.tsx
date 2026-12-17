export default function AdminSettings() {
  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-[#173F32]">Business settings</h1>
      <form className="mt-7 grid gap-5 bg-white p-6 sm:grid-cols-2">
        <label><span className="field-label">Business name</span><input className="field" defaultValue="ALAYO WOODCRAFT"/></label>
        <label><span className="field-label">Phone number</span><input className="field" defaultValue="08141734044"/></label>
        <label><span className="field-label">WhatsApp number</span><input className="field" defaultValue="2348141734044"/></label>
        <label><span className="field-label">Email</span><input className="field" type="email"/></label>
        <label className="sm:col-span-2"><span className="field-label">Physical address</span><input className="field"/></label>
        <label className="sm:col-span-2"><span className="field-label">About description</span><textarea className="field min-h-32"/></label>
        <button className="button button-primary sm:col-span-2" type="button">Save settings</button>
      </form>
    </div>
  );
}
