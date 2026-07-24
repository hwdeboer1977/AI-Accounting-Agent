import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import * as ImagePicker from "expo-image-picker";
import { login, uploadPhoto, pollUntilReady, bookInvoice } from "./api";

const INDIGO = "#4f46e5";
const EMERALD = "#059669";

export default function App() {
  const [screen, setScreen] = useState("login"); // login | home | working | result
  const [invoice, setInvoice] = useState(null);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function capture() {
    setError("");
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setError("Camera permission is required.");
      return;
    }
    const shot = await ImagePicker.launchCameraAsync({ quality: 0.6 });
    if (shot.canceled) return;

    const uri = shot.assets[0].uri;
    setPreview(uri);
    setScreen("working");
    try {
      setStatus("Uploading…");
      const created = await uploadPhoto(uri);
      setStatus("Reading the receipt…");
      const inv = await pollUntilReady(created.id);
      setInvoice(inv);
      setScreen("result");
    } catch (e) {
      setError(e.message);
      setScreen("home");
    }
  }

  async function book() {
    setStatus("Booking…");
    setScreen("working");
    try {
      const booked = await bookInvoice(invoice.id);
      setInvoice(booked);
      setScreen("result");
    } catch (e) {
      setError(e.message);
      setScreen("result");
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      {screen === "login" && <Login onDone={() => setScreen("home")} />}
      {screen === "home" && <Home onCapture={capture} error={error} />}
      {screen === "working" && <Working status={status} preview={preview} />}
      {screen === "result" && (
        <Result
          invoice={invoice}
          onBook={book}
          onNew={() => {
            setInvoice(null);
            setPreview(null);
            setScreen("home");
          }}
        />
      )}
    </SafeAreaView>
  );
}

function Login({ onDone }) {
  const [email, setEmail] = useState("demo@accounting.dev");
  const [password, setPassword] = useState("demo1234");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function submit() {
    setBusy(true);
    setErr("");
    try {
      await login(email, password);
      onDone();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.center}>
      <View style={styles.logo}>
        <Text style={styles.logoText}>AA</Text>
      </View>
      <Text style={styles.h1}>Accounting Agent</Text>
      <Text style={styles.sub}>Sign in to the demo</Text>

      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="Email"
      />
      <TextInput
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholder="Password"
      />
      {err ? <Text style={styles.error}>{err}</Text> : null}
      <TouchableOpacity style={styles.primaryBtn} onPress={submit} disabled={busy}>
        <Text style={styles.primaryBtnText}>{busy ? "Signing in…" : "Sign in"}</Text>
      </TouchableOpacity>
    </View>
  );
}

function Home({ onCapture, error }) {
  return (
    <View style={styles.center}>
      <Text style={styles.emoji}>🧾</Text>
      <Text style={styles.h1}>Snap a receipt</Text>
      <Text style={styles.sub}>
        Photograph a bonnetje. We extract the vendor, amount and BTW, then let you book it.
      </Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <TouchableOpacity style={styles.primaryBtn} onPress={onCapture}>
        <Text style={styles.primaryBtnText}>📷  Take photo</Text>
      </TouchableOpacity>
    </View>
  );
}

function Working({ status, preview }) {
  return (
    <View style={styles.center}>
      {preview ? <Image source={{ uri: preview }} style={styles.preview} /> : null}
      <ActivityIndicator size="large" color={INDIGO} style={{ marginTop: 24 }} />
      <Text style={[styles.sub, { marginTop: 12 }]}>{status}</Text>
    </View>
  );
}

function Result({ invoice, onBook, onNew }) {
  const booked = invoice.status === "booked";
  const euro = (n) =>
    n == null ? "—" : "€ " + Number(n).toLocaleString("nl-NL", { minimumFractionDigits: 2 });

  return (
    <ScrollView contentContainerStyle={styles.resultWrap}>
      <View style={[styles.badge, { backgroundColor: booked ? "#ecfdf5" : "#eef2ff" }]}>
        <Text style={{ color: booked ? EMERALD : INDIGO, fontWeight: "700" }}>
          {booked ? "✓ Booked" : "Needs review"}
        </Text>
      </View>

      <Text style={styles.vendor}>{invoice.vendor || "Unknown vendor"}</Text>
      <Text style={styles.path}>{invoice.processing_path}</Text>

      <View style={styles.card}>
        <Row label="Date" value={invoice.invoice_date || "—"} />
        <Row label="Amount excl. VAT" value={euro(invoice.amount_excl_vat)} />
        <Row label={`VAT (${invoice.vat_rate || "—"})`} value={euro(invoice.vat_amount)} />
        <Row label="Total incl. VAT" value={euro(invoice.amount_incl_vat)} strong />
        <Row label="Category" value={invoice.category || "—"} />
      </View>

      {!booked ? (
        <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: EMERALD }]} onPress={onBook}>
          <Text style={styles.primaryBtnText}>Book it</Text>
        </TouchableOpacity>
      ) : (
        <Text style={[styles.sub, { textAlign: "center" }]}>
          Saved to the books. It’s now in the web inbox and dashboard.
        </Text>
      )}
      <TouchableOpacity style={styles.ghostBtn} onPress={onNew}>
        <Text style={styles.ghostBtnText}>Scan another</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Row({ label, value, strong }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, strong && { fontWeight: "700", color: "#0f172a" }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f8fafc" },
  center: { flex: 1, justifyContent: "center", paddingHorizontal: 28 },
  logo: {
    alignSelf: "center",
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: INDIGO,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  logoText: { color: "#fff", fontWeight: "800", fontSize: 20 },
  emoji: { fontSize: 56, textAlign: "center", marginBottom: 8 },
  h1: { fontSize: 24, fontWeight: "700", color: "#0f172a", textAlign: "center" },
  sub: { fontSize: 15, color: "#64748b", textAlign: "center", marginTop: 6, marginBottom: 20 },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 12,
  },
  primaryBtn: {
    backgroundColor: INDIGO,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 8,
  },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  ghostBtn: { paddingVertical: 14, alignItems: "center", marginTop: 4 },
  ghostBtnText: { color: "#64748b", fontWeight: "600" },
  error: { color: "#e11d48", textAlign: "center", marginBottom: 10 },
  preview: { width: 160, height: 200, borderRadius: 12, alignSelf: "center", resizeMode: "cover" },
  resultWrap: { padding: 24, paddingTop: 40 },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 12,
  },
  vendor: { fontSize: 26, fontWeight: "800", color: "#0f172a" },
  path: { fontSize: 13, color: "#7c3aed", marginTop: 4, marginBottom: 20 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 16,
    marginBottom: 20,
  },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8 },
  rowLabel: { color: "#64748b", fontSize: 15 },
  rowValue: { color: "#334155", fontSize: 15 },
});
