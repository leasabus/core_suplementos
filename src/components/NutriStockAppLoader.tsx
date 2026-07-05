"use client";

import dynamic from "next/dynamic";

const NutriStockApp = dynamic(() => import("./NutriStockApp").then((m) => m.NutriStockApp), {
  ssr: false,
});

export default NutriStockApp;
