import { Suspense } from "react";
import ReviewNgo from "./review-client";

export default function Page() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <ReviewNgo />
    </Suspense>
  );
}
