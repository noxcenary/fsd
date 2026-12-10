import { Suspense } from "react";
import Matches from "./matches-client";

export default function Page() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Matches />
    </Suspense>
  );
}
