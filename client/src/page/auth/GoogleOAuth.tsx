import Logo from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useStore } from "@/store/store";
import { useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

const GoogleOAuth = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const status = params.get("status");
  const token = params.get("token");
  const organizationId = params.get("organizationId");

  const { setAccessToken } = useStore();

  useEffect(() => {
    if (status === "failure") {
      // Başarısız giriş durumunda kullanıcıyı bilgilendir
      return;
    }

    if (token && organizationId) {
      // Token'ı store'a kaydet
      setAccessToken(token);

      // Kullanıcı bilgilerini sessionStorage'a kaydedelim
      // Ana sayfaya yönlendir
      navigate(`/organization/${organizationId}`);
    } else {
      navigate("/");
    }
  }, [status, token, organizationId, navigate, setAccessToken]);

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
            {status === "failure" ? (
              <>
                <h1>Yaptığınız oturum açma işlemi başarısız oldu</h1>
                <p>Google ile oturum açamadınız. Lütfen tekrar deneyin.</p>
                <Button
                  onClick={() => navigate("/")}
                  style={{ marginTop: "20px" }}
                >
                  Giriş Sayfasına Dön
                </Button>
              </>
            ) : (
              <>
                <h1>Giriş yapılıyor...</h1>
                <p>Lütfen bekleyin, yönlendiriliyorsunuz.</p>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GoogleOAuth;
