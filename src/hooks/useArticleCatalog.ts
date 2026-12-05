import { useCallback, useEffect, useState } from "react";
import type { ArticleCatalog } from "../domain/catalog";
import { loadArticleCatalog } from "../services/catalogService";

interface CatalogState {
  catalog: ArticleCatalog | null;
  error: string;
  status: "loading" | "ready" | "error";
}

export function useArticleCatalog() {
  const [state, setState] = useState<CatalogState>({
    catalog: null,
    error: "",
    status: "loading",
  });
  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    let active = true;

    loadArticleCatalog(fetch, requestId > 0)
      .then((catalog) => {
        if (active) {
          setState({ catalog, error: "", status: "ready" });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            catalog: null,
            error:
              error instanceof Error
                ? error.message
                : "文章目录暂不可用，请稍后重试。",
            status: "error",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [requestId]);

  const retry = useCallback(() => {
    setState({ catalog: null, error: "", status: "loading" });
    setRequestId((current) => current + 1);
  }, []);

  return { ...state, retry };
}
