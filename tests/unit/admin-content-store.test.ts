/**
 * Unit Test Suite for Admin Content & Editorial Reactive Store
 * Wrangler Surgical Instruments · P6-14
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  useAdminContentStore,
  createInitialContentState,
  loadContentStateFromStorage,
  saveContentStateToStorage,
  ADMIN_CONTENT_STORAGE_KEY,
} from "../../src/features/admin/content/admin-content-store";

describe("Admin Content & Editorial Reactive Store Suite (P6-14)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("initializes with authentic articles, pages, blocks, promotions, and locations", () => {
    const { result } = renderHook(() => useAdminContentStore());

    expect(result.current.articles.length).toBeGreaterThanOrEqual(4);
    expect(result.current.pages.length).toBeGreaterThanOrEqual(6);
    expect(result.current.siteBlocks.length).toBeGreaterThanOrEqual(4);
    expect(result.current.promotions.length).toBeGreaterThanOrEqual(4);
    expect(result.current.locations.length).toBeGreaterThanOrEqual(3);

    const { metrics } = result.current;
    expect(metrics.totalArticles).toBeGreaterThanOrEqual(4);
    expect(metrics.publishedArticles).toBeGreaterThan(0);
    expect(metrics.draftArticles).toBeGreaterThanOrEqual(1);
    expect(metrics.totalPages).toBeGreaterThanOrEqual(6);
    expect(metrics.publishedPages).toBeGreaterThanOrEqual(6);
    expect(metrics.activeBlocks).toBeGreaterThanOrEqual(3);
    expect(metrics.activePromotions).toBeGreaterThanOrEqual(3);
    expect(metrics.totalRedeemedPromotions).toBeGreaterThan(0);
    expect(metrics.activeLocations).toBeGreaterThanOrEqual(3);
  });

  it("creates a new clinical article and prepends to articles list", () => {
    const { result } = renderHook(() => useAdminContentStore());
    const initialCount = result.current.articles.length;

    act(() => {
      result.current.saveArticle({
        id: "art-test-101",
        slug: "laparoscopic-trocar-insertion-safety",
        title: "Laparoscopic Trocar Insertion Safety & Cannula Maintenance",
        excerpt: "Best practices on trocar maintenance, valve lubrication, and abdominal entry safety.",
        bodyMarkdown: "# Trocar Insertion Safety\n\nClinical guidelines for laparoscopic ports.",
        authorName: "Dr. Farooq Qureshi",
        category: "clinical_guides",
        readingTimeMinutes: 5,
        isPublished: true,
      });
    });

    expect(result.current.articles.length).toBe(initialCount + 1);
    const added = result.current.articles.find((a) => a.id === "art-test-101");
    expect(added).toBeDefined();
    expect(added!.title).toBe("Laparoscopic Trocar Insertion Safety & Cannula Maintenance");
    expect(added!.slug).toBe("laparoscopic-trocar-insertion-safety");
    expect(added!.isPublished).toBe(true);
    expect(added!.createdAt).toBeDefined();
  });

  it("updates an existing clinical article", () => {
    const { result } = renderHook(() => useAdminContentStore());
    const target = result.current.articles[0];

    act(() => {
      result.current.saveArticle({
        ...target,
        title: "Updated Care & Sterilization Protocol v2",
        readingTimeMinutes: 10,
      });
    });

    const updated = result.current.articles.find((a) => a.id === target.id);
    expect(updated!.title).toBe("Updated Care & Sterilization Protocol v2");
    expect(updated!.readingTimeMinutes).toBe(10);
  });

  it("toggles article publish state and updates metrics", () => {
    const { result } = renderHook(() => useAdminContentStore());
    const target = result.current.articles.find((a) => !a.isPublished);
    expect(target).toBeDefined();

    const prevPublished = result.current.metrics.publishedArticles;

    act(() => {
      result.current.toggleArticlePublish(target!.id);
    });

    let updated = result.current.articles.find((a) => a.id === target!.id);
    expect(updated!.isPublished).toBe(true);
    expect(result.current.metrics.publishedArticles).toBe(prevPublished + 1);

    // Toggle back
    act(() => {
      result.current.toggleArticlePublish(target!.id);
    });

    updated = result.current.articles.find((a) => a.id === target!.id);
    expect(updated!.isPublished).toBe(false);
    expect(result.current.metrics.publishedArticles).toBe(prevPublished);
  });

  it("deletes an article by id", () => {
    const { result } = renderHook(() => useAdminContentStore());
    const target = result.current.articles[0];
    const prevCount = result.current.articles.length;

    act(() => {
      result.current.deleteArticle(target.id);
    });

    expect(result.current.articles.length).toBe(prevCount - 1);
    expect(result.current.articles.find((a) => a.id === target.id)).toBeUndefined();
  });

  it("updates a master page and toggles its publish state", () => {
    const { result } = renderHook(() => useAdminContentStore());
    const aboutPage = result.current.pages.find((p) => p.slug === "about");
    expect(aboutPage).toBeDefined();

    act(() => {
      result.current.savePage({
        ...aboutPage!,
        title: "About Wrangler Surgical (Expanded)",
        metaTitle: "Expanded About Us | Wrangler Surgical",
      });
    });

    let updated = result.current.pages.find((p) => p.slug === "about");
    expect(updated!.title).toBe("About Wrangler Surgical (Expanded)");
    expect(updated!.metaTitle).toBe("Expanded About Us | Wrangler Surgical");

    act(() => {
      result.current.togglePagePublish(aboutPage!.id);
    });

    updated = result.current.pages.find((p) => p.slug === "about");
    expect(updated!.isPublished).toBe(false);
  });

  it("configures dynamic site block content and toggles active state", () => {
    const { result } = renderHook(() => useAdminContentStore());
    const heroBlock = result.current.siteBlocks.find((b) => b.key === "home_hero");
    expect(heroBlock).toBeDefined();

    act(() => {
      result.current.updateSiteBlock(heroBlock!.id, {
        headline: "New Dynamic Hero Headline",
      });
    });

    let updated = result.current.siteBlocks.find((b) => b.id === heroBlock!.id);
    expect(updated!.content.headline).toBe("New Dynamic Hero Headline");

    act(() => {
      result.current.toggleSiteBlockActive(heroBlock!.id);
    });

    updated = result.current.siteBlocks.find((b) => b.id === heroBlock!.id);
    expect(updated!.isActive).toBe(false);
  });

  it("creates, toggles, and deletes promotional vouchers", () => {
    const { result } = renderHook(() => useAdminContentStore());
    const initialCount = result.current.promotions.length;

    act(() => {
      result.current.savePromotion({
        id: "promo-test-1",
        code: "TEST-SAVE-20",
        name: "Test 20% Voucher",
        discountType: "percentage",
        discountValue: 20,
        minOrderAmountPkr: 100000,
        validFrom: "2026-10-01T00:00:00Z",
        validUntil: "2026-12-31T23:59:59Z",
        timesUsed: 0,
        isActive: true,
      });
    });

    expect(result.current.promotions.length).toBe(initialCount + 1);
    let promo = result.current.promotions.find((p) => p.id === "promo-test-1");
    expect(promo).toBeDefined();
    expect(promo!.code).toBe("TEST-SAVE-20");

    act(() => {
      result.current.togglePromotionActive("promo-test-1");
    });

    promo = result.current.promotions.find((p) => p.id === "promo-test-1");
    expect(promo!.isActive).toBe(false);

    act(() => {
      result.current.deletePromotion("promo-test-1");
    });

    expect(result.current.promotions.length).toBe(initialCount);
    expect(result.current.promotions.find((p) => p.id === "promo-test-1")).toBeUndefined();
  });

  it("creates, toggles, and deletes physical facilities", () => {
    const { result } = renderHook(() => useAdminContentStore());
    const initialCount = result.current.locations.length;

    act(() => {
      result.current.saveLocation({
        id: "loc-test-1",
        name: "Dubai Logistics Gateway",
        addressLine1: "Dubai Airport Freezone, DAFZA",
        city: "Dubai",
        countryCode: "AE",
        isFactory: false,
        isHeadquarters: false,
        isActive: true,
        sortOrder: 4,
      });
    });

    expect(result.current.locations.length).toBe(initialCount + 1);
    let loc = result.current.locations.find((l) => l.id === "loc-test-1");
    expect(loc).toBeDefined();
    expect(loc!.city).toBe("Dubai");

    act(() => {
      result.current.toggleLocationActive("loc-test-1");
    });

    loc = result.current.locations.find((l) => l.id === "loc-test-1");
    expect(loc!.isActive).toBe(false);

    act(() => {
      result.current.deleteLocation("loc-test-1");
    });

    expect(result.current.locations.length).toBe(initialCount);
    expect(result.current.locations.find((l) => l.id === "loc-test-1")).toBeUndefined();
  });

  it("resets content state back to authentic initial configuration", () => {
    const { result } = renderHook(() => useAdminContentStore());

    act(() => {
      result.current.deleteArticle(result.current.articles[0].id);
    });

    act(() => {
      result.current.resetToInitialContent();
    });

    expect(result.current.articles.length).toBeGreaterThanOrEqual(4);
  });

  it("recovers safely from malformed JSON in localStorage", () => {
    localStorage.setItem(ADMIN_CONTENT_STORAGE_KEY, "invalid-json{{{}");
    const loaded = loadContentStateFromStorage();
    expect(loaded.articles.length).toBeGreaterThanOrEqual(4);
    expect(loaded.pages.length).toBeGreaterThanOrEqual(6);
  });

  it("saves and loads content state faithfully in localStorage", () => {
    const state = createInitialContentState();
    saveContentStateToStorage(state);

    const raw = localStorage.getItem(ADMIN_CONTENT_STORAGE_KEY);
    expect(raw).toBeTruthy();

    const loaded = loadContentStateFromStorage();
    expect(loaded.articles.length).toBe(state.articles.length);
    expect(loaded.pages.length).toBe(state.pages.length);
    expect(loaded.promotions.length).toBe(state.promotions.length);
  });
});
