import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://jsaykwkxtukjocthrivb.supabase.co",
  "sb_publishable_urak3A-JVKuTKpJJnTisPA_VAE72dfa"
);

const sections = [
  "Dashboard",
  "Rivenditori",
  "Prodotti",
  "Credito",
  "Preventivi",
  "Ordini",
  "News",
  "Listini",
  "Chat",
  "Impostazioni",
];

export default function App() {
  const [activeSection, setActiveSection] = useState("Dashboard");
  const [isLogin, setIsLogin] = useState(true);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [companyName, setCompanyName] = useState("");
  const [partitaIva, setPartitaIva] = useState("");
  const [phone, setPhone] = useState("");

  const [profiles, setProfiles] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [news, setNews] = useState([]);
  const [priceLists, setPriceLists] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);

  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    reseller_price: "",
    stock: "",
    image_url: "",
  });

  const [newNews, setNewNews] = useState({
    title: "",
    content: "",
  });

  const [newList, setNewList] = useState({
    title: "",
    file_url: "",
  });

  const [newChat, setNewChat] = useState("");

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (user) loadAllData();
  }, [user]);

  async function checkUser() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    setUser(user);
    setLoading(false);
  }

  async function loadAllData() {
    const { data: profilesData } = await supabase.from("profiles").select("*");
    const { data: productsData } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    const { data: ordersData } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    const { data: quotesData } = await supabase.from("quotes").select("*").order("created_at", { ascending: false });
    const { data: newsData } = await supabase.from("news").select("*").order("created_at", { ascending: false });
    const { data: listsData } = await supabase.from("price_lists").select("*").order("created_at", { ascending: false });
    const { data: chatData } = await supabase.from("chat_messages").select("*").order("created_at", { ascending: false });

    setProfiles(profilesData || []);
    setProducts(productsData || []);
    setOrders(ordersData || []);
    setQuotes(quotesData || []);
    setNews(newsData || []);
    setPriceLists(listsData || []);
    setChatMessages(chatData || []);
  }

  async function handleRegister() {
    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) {
      alert(error.message);
      return;
    }

    const userId = data.user.id;

    const { error: profileError } = await supabase.from("profiles").insert([
      {
        id: userId,
        email,
        company_name: companyName,
        partita_iva: partitaIva,
        phone,
        approved: false,
        role: "reseller",
        credit: 0,
      },
    ]);

    if (profileError) {
      alert(profileError.message);
      return;
    }

    alert("Registrazione completata. Attendi approvazione admin.");
  }

  async function handleLogin() {
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      alert(error.message);
      return;
    }

    checkUser();
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  async function approveUser(id, value) {
    await supabase.from("profiles").update({ approved: value }).eq("id", id);
    loadAllData();
  }

  async function updateCredit(id, credit) {
    await supabase.from("profiles").update({ credit }).eq("id", id);
    loadAllData();
  }

  async function addProduct() {
    await supabase.from("products").insert([
      {
        ...newProduct,
        price: Number(newProduct.price),
        reseller_price: Number(newProduct.reseller_price),
        stock: Number(newProduct.stock),
        active: true,
      },
    ]);

    setNewProduct({
      name: "",
      description: "",
      price: "",
      reseller_price: "",
      stock: "",
      image_url: "",
    });

    loadAllData();
  }

  async function deleteProduct(id) {
    await supabase.from("products").delete().eq("id", id);
    loadAllData();
  }

  async function addNews() {
    await supabase.from("news").insert([{ ...newNews, active: true }]);
    setNewNews({ title: "", content: "" });
    loadAllData();
  }

  async function addList() {
    await supabase.from("price_lists").insert([{ ...newList, active: true }]);
    setNewList({ title: "", file_url: "" });
    loadAllData();
  }

  async function sendChat() {
    if (!newChat.trim()) return;

    await supabase.from("chat_messages").insert([
      {
        sender_email: user.email,
        message: newChat,
      },
    ]);

    setNewChat("");
    loadAllData();
  }

  if (loading) return <Screen text="Caricamento..." />;

  if (!user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        <div className="w-[420px] bg-zinc-950 border border-emerald-500/40 rounded-3xl p-8 shadow-2xl">
          <h1 className="text-3xl font-black text-emerald-400 mb-2">GLOBOTECH B2B</h1>
          <p className="text-zinc-400 mb-6">{isLogin ? "Accesso area riservata" : "Registrazione azienda"}</p>

          <Input label="Email" value={email} setValue={setEmail} />
          <Input label="Password" type="password" value={password} setValue={setPassword} />

          {!isLogin && (
            <>
              <Input label="Nome azienda" value={companyName} setValue={setCompanyName} />
              <Input label="Partita IVA" value={partitaIva} setValue={setPartitaIva} />
              <Input label="Telefono" value={phone} setValue={setPhone} />
            </>
          )}

          <button onClick={isLogin ? handleLogin : handleRegister} className="w-full bg-emerald-600 hover:bg-emerald-500 p-4 rounded-xl font-bold">
            {isLogin ? "Accedi" : "Registrati"}
          </button>

          <button onClick={() => setIsLogin(!isLogin)} className="w-full mt-4 border border-zinc-800 p-4 rounded-xl text-zinc-400">
            {isLogin ? "Non hai un account? Registrati" : "Hai già un account? Accedi"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white flex">
      <aside className="w-72 bg-zinc-950 border-r border-emerald-500/30 p-6">
        <h1 className="text-2xl font-black text-emerald-400 mb-1">GLOBOTECH</h1>
        <p className="text-xs text-zinc-500 mb-8">B2B CONTROL CENTER</p>

        {sections.map((section) => (
          <button
            key={section}
            onClick={() => setActiveSection(section)}
            className={`w-full text-left px-4 py-3 rounded-xl mb-2 ${
              activeSection === section ? "bg-emerald-600 text-white" : "hover:bg-zinc-900 text-zinc-300"
            }`}
          >
            {section}
          </button>
        ))}

        <button onClick={handleLogout} className="w-full mt-8 bg-red-600 p-3 rounded-xl font-bold">
          Logout
        </button>
      </aside>

      <main className="flex-1 p-8">
        <div className="mb-8">
          <h2 className="text-4xl font-black">{activeSection}</h2>
          <p className="text-zinc-500">Accesso: {user.email}</p>
        </div>

        {activeSection === "Dashboard" && (
          <Grid>
            <Card title="Rivenditori" value={profiles.length} />
            <Card title="Prodotti" value={products.length} />
            <Card title="Ordini" value={orders.length} />
            <Card title="Preventivi" value={quotes.length} />
            <Card title="Listini" value={priceLists.length} />
            <Card title="Messaggi Chat" value={chatMessages.length} />
          </Grid>
        )}

        {activeSection === "Rivenditori" && (
          <Table
            headers={["Email", "Azienda", "P.IVA", "Telefono", "Credito", "Stato"]}
            rows={profiles.map((p) => [
              p.email,
              p.company_name,
              p.partita_iva,
              p.phone,
              <input className="Input" defaultValue={p.credit} onBlur={(e) => updateCredit(p.id, Number(e.target.value))} />,
              <button onClick={() => approveUser(p.id, !p.approved)} className={p.approved ? "BtnGreen" : "BtnRed"}>
                {p.approved ? "Approvato" : "Da approvare"}
              </button>,
            ])}
          />
        )}

        {activeSection === "Prodotti" && (
          <>
            <Panel title="Aggiungi prodotto">
              <Input label="Nome prodotto" value={newProduct.name} setValue={(v) => setNewProduct({ ...newProduct, name: v })} />
              <Input label="Descrizione" value={newProduct.description} setValue={(v) => setNewProduct({ ...newProduct, description: v })} />
              <Input label="Prezzo pubblico" value={newProduct.price} setValue={(v) => setNewProduct({ ...newProduct, price: v })} />
              <Input label="Prezzo rivenditore" value={newProduct.reseller_price} setValue={(v) => setNewProduct({ ...newProduct, reseller_price: v })} />
              <Input label="Giacenza" value={newProduct.stock} setValue={(v) => setNewProduct({ ...newProduct, stock: v })} />
              <Input label="URL immagine" value={newProduct.image_url} setValue={(v) => setNewProduct({ ...newProduct, image_url: v })} />
              <button onClick={addProduct} className="BtnGreen">Salva prodotto</button>
            </Panel>

            <Table
              headers={["Prodotto", "Prezzo", "B2B", "Stock", "Azione"]}
              rows={products.map((p) => [
                p.name,
                `€ ${p.price}`,
                `€ ${p.reseller_price}`,
                p.stock,
                <button onClick={() => deleteProduct(p.id)} className="BtnRed">Elimina</button>,
              ])}
            />
          </>
        )}

        {activeSection === "Credito" && (
          <Table
            headers={["Cliente", "Azienda", "Credito virtuale"]}
            rows={profiles.map((p) => [
              p.email,
              p.company_name,
              <input className="Input" defaultValue={p.credit} onBlur={(e) => updateCredit(p.id, Number(e.target.value))} />,
            ])}
          />
        )}

        {activeSection === "Preventivi" && (
          <Table headers={["Email", "Messaggio", "Stato"]} rows={quotes.map((q) => [q.customer_email, q.message, q.status])} />
        )}

        {activeSection === "Ordini" && (
          <Table headers={["Email", "Totale", "Stato"]} rows={orders.map((o) => [o.customer_email, `€ ${o.total}`, o.status])} />
        )}

        {activeSection === "News" && (
          <>
            <Panel title="Crea news">
              <Input label="Titolo" value={newNews.title} setValue={(v) => setNewNews({ ...newNews, title: v })} />
              <Input label="Contenuto" value={newNews.content} setValue={(v) => setNewNews({ ...newNews, content: v })} />
              <button onClick={addNews} className="BtnGreen">Pubblica news</button>
            </Panel>
            <Table headers={["Titolo", "Contenuto"]} rows={news.map((n) => [n.title, n.content])} />
          </>
        )}

        {activeSection === "Listini" && (
          <>
            <Panel title="Carica listino">
              <Input label="Titolo listino" value={newList.title} setValue={(v) => setNewList({ ...newList, title: v })} />
              <Input label="URL file PDF/Excel" value={newList.file_url} setValue={(v) => setNewList({ ...newList, file_url: v })} />
              <button onClick={addList} className="BtnGreen">Salva listino</button>
            </Panel>
            <Table headers={["Titolo", "File"]} rows={priceLists.map((l) => [l.title, l.file_url])} />
          </>
        )}

        {activeSection === "Chat" && (
          <Panel title="Chat interna B2B">
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 h-80 overflow-y-auto mb-4">
              {chatMessages.map((m) => (
                <div key={m.id} className="mb-4">
                  <p className="text-emerald-400 text-sm">{m.sender_email}</p>
                  <p>{m.message}</p>
                </div>
              ))}
            </div>
            <Input label="Scrivi messaggio" value={newChat} setValue={setNewChat} />
            <button onClick={sendChat} className="BtnGreen">Invia</button>
          </Panel>
        )}

        {activeSection === "Impostazioni" && (
          <Panel title="Impostazioni piattaforma">
            <p className="text-zinc-400 mb-4">Qui aggiungeremo logo, colori, margini, notifiche, WhatsApp, ruoli admin e impostazioni ecommerce.</p>
            <Card title="Modalità" value="Premium Cyber-Tech" />
          </Panel>
        )}
      </main>

      <style>{`
        .Input {
          width: 100%;
          padding: 14px;
          margin-bottom: 14px;
          border-radius: 12px;
          background: #050505;
          border: 1px solid #27272a;
          color: white;
        }
        .BtnGreen {
          background: #059669;
          padding: 12px 18px;
          border-radius: 12px;
          font-weight: 700;
        }
        .BtnRed {
          background: #dc2626;
          padding: 12px 18px;
          border-radius: 12px;
          font-weight: 700;
        }
      `}</style>
    </div>
  );
}

function Screen({ text }) {
  return <div className="min-h-screen bg-black text-emerald-400 flex items-center justify-center">{text}</div>;
}

function Input({ label, value, setValue, type = "text" }) {
  return (
    <input
      type={type}
      placeholder={label}
      className="Input"
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  );
}

function Grid({ children }) {
  return <div className="grid grid-cols-1 md:grid-cols-3 gap-6">{children}</div>;
}

function Card({ title, value }) {
  return (
    <div className="bg-zinc-950 border border-emerald-500/40 rounded-2xl p-6 shadow-xl">
      <p className="text-zinc-400">{title}</p>
      <h3 className="text-4xl font-black text-emerald-400 mt-2">{value}</h3>
    </div>
  );
}

function Panel({ title, children }) {
  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 mb-8">
      <h3 className="text-2xl font-bold text-emerald-400 mb-5">{title}</h3>
      {children}
    </div>
  );
}

function Table({ headers, rows }) {
  return (
    <div className="overflow-x-auto bg-zinc-950 border border-zinc-800 rounded-2xl">
      <table className="w-full">
        <thead>
          <tr className="border-b border-zinc-800">
            {headers.map((h) => (
              <th key={h} className="text-left p-4 text-emerald-400">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-zinc-900">
              {row.map((cell, j) => (
                <td key={j} className="p-4">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}