# Configurando login, histórico e favoritos (Neon)

O app funciona normalmente sem isso — os botões de login/histórico/favoritos
só aparecem depois que `VITE_NEON_URL` for definida.

## 1. Projeto no Neon

1. Crie o projeto em https://console.neon.tech numa região da **AWS**, com
   Postgres 18 ou menor.
2. Ative **Auth**. Em OAuth providers, deixe o **Google** ativo; o login por
   e-mail não é usado e pode ficar desligado.
3. Ative **Data API**, com o JWKS do próprio Neon Auth. Deixe
   "Grant public schema access" desmarcado.
4. No **SQL Editor**, rode o conteúdo de `neon/schema.sql`.

## 2. Variável de ambiente

`VITE_NEON_URL` é a URL da Data API sem o `.apirest` e sem o `/rest/v1`:

```
VITE_NEON_URL=https://ep-xxx.c-0.us-east-1.aws.neon.tech/neondb
```

Coloque no `.env.local` e, para produção, em **Settings → Environment
Variables** na Vercel. Nunca use aqui a connection string (`postgresql://...`),
que contém a senha do banco.

## 3. Google em produção

Em desenvolvimento, o Neon oferece credenciais Google compartilhadas. Em produção:

1. No Google Cloud, em **Credentials**, abra o OAuth client do Repit e adicione
   em **Authorized redirect URIs**:
   `https://ep-xxx.neonauth.c-0.us-east-1.aws.neon.tech/neondb/auth/callback/google`
2. No Neon, cadastre o **Client ID** e o **Client Secret** no provider Google.
3. Adicione o domínio de produção aos domínios confiáveis do Auth.
4. Desligue **Allow Localhost** quando não precisar mais testar localmente.
