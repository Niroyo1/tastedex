import "dotenv/config";
import { ensureLibraryRows } from "@/lib/library-rows";

ensureLibraryRows()
  .then(() => {
    console.log("Library rows ensured for all users");
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });