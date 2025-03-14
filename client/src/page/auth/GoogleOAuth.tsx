import Logo from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useStore } from "@/store/store";
import { useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

const GoogleOAuth = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const accessToken = params.get("access_token");
  const currentOrganization = params.get("currentOrganization");

  const { setAccessToken } = useStore();

  useEffect(() => {
    if (accessToken) {
      setAccessToken(accessToken);
      if (currentOrganization) {
        navigate(`/organization/${currentOrganization}`);
      } else {
        navigate("/");
      }
    }
  }, [accessToken, currentOrganization, navigate, setAccessToken]);

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link
          to="/"
          className="flex items-center gap-2 self-center font-medium"
        >
          <Logo />
          Team Baboon.
        </Link>
        <div className="flex flex-col gap-6"></div>
      </div>
      <Card>
        <CardContent>
          <div style={{ textAlign: "center", marginTop: "50px" }}>
            <h1>Yaptığınız oturum açma işlemi başarısız oldu</h1>
            <p>Google ile oturum açamadınız. Lütfen tekrar deneyin.</p>

            <Button onClick={() => navigate("/")} style={{ marginTop: "20px" }}>
              Giriş Yap
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GoogleOAuth;
