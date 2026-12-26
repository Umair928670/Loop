import Composer from "../components/Composer";
import { Navigate, useSearchParams } from "react-router-dom";
export default function Create() {
  const [params] = useSearchParams();
  return params.has("story") ? <Navigate replace to="/create/story" /> : <Composer />;
}
