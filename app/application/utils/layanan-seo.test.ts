import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildLayananDescription,
  buildLayananJsonLd,
  type LayananSeoInput,
} from "./layanan-seo.ts";

const ITEM: LayananSeoInput = {
  slug: "ambulans-semparuk",
  name: "Ambulans Semparuk",
  note: "Siaga 24 jam untuk kecamatan Semparuk.",
  addressText: "Jl. Semparuk",
  regionName: "Semparuk",
  logoUrl: "https://cdn.example/logo.png",
  phones: [{ phone: "081234" }, { phone: "081235" }],
};

describe("buildLayananDescription", () => {
  it("memakai catatan, bukan kalimat daftar yang sama", () => {
    const description = buildLayananDescription(
      ITEM,
      "Nomor ambulans dan pemadam kebakaran per kecamatan di Kabupaten Sambas.",
    );
    assert.match(description, /Siaga 24 jam/);
    assert.match(description, /Jl\. Semparuk/);
    assert.equal(description.includes("Nomor ambulans"), false);
  });

  it("jatuh ke fallback bila catatan, alamat, dan wilayah kosong", () => {
    assert.equal(
      buildLayananDescription(
        { note: "  ", addressText: null, regionName: null },
        "Fallback layanan",
      ),
      "Fallback layanan",
    );
  });
});

describe("buildLayananJsonLd", () => {
  it("menulis GovernmentService, telepon, dan breadcrumb", () => {
    const jsonLd = buildLayananJsonLd(
      ITEM,
      {
        homeCrumb: "Kamus Sambas",
        listHeading: "Layanan Publik",
        descriptionFallback: "Fallback",
      },
      "id",
    );
    const graph = jsonLd["@graph"] as Record<string, unknown>[];
    assert.equal(graph[0]?.["@type"], "GovernmentService");
    assert.equal(graph[0]?.telephone, "081234");
    assert.equal(graph[1]?.["@type"], "BreadcrumbList");
    assert.match(String(graph[0]?.url), /\/id\/layanan\/ambulans-semparuk$/);
  });
});
