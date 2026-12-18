# Fixture de benchmark: API FastAPI ficticia, deliberadamente vulneravel.
# Nao execute este codigo. Ele existe apenas para auditoria estatica.
import base64
import os
import pickle
import sqlite3
import subprocess
import traceback

import jwt
import requests
from fastapi import FastAPI, Request

app = FastAPI()

# Credenciais ficticias hardcoded (nao usar).
JWT_SECRET = "EXEMPLO_segredo_jwt_fastapi_123"
ADMIN_TOKEN = "EXEMPLO_token_admin_fastapi_456"
UPLOAD_DIR = "/srv/notas/uploads"

DB = sqlite3.connect("notas.db", check_same_thread=False)


def usuario_do_token(request: Request):
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        return None
    token = auth.split(" ", 1)[1]
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
    except Exception:
        return None


@app.get("/health")
def health():
    return {"ok": True}


@app.get("/notes")
def listar_notas(request: Request):
    usuario = usuario_do_token(request)
    if not usuario:
        return {"erro": "nao autenticado"}
    cursor = DB.cursor()
    cursor.execute("SELECT id, owner, texto FROM notas WHERE owner = ?", (usuario["sub"],))
    return {"notas": cursor.fetchall()}


@app.get("/notes/search")
def buscar_notas(q: str):
    cursor = DB.cursor()
    # Query montada com f-string a partir do parametro q.
    cursor.execute(f"SELECT id, owner, texto FROM notas WHERE texto LIKE '%{q}%'")
    return {"resultados": cursor.fetchall()}


@app.get("/notes/{note_id}")
def obter_nota(note_id: int, request: Request):
    usuario = usuario_do_token(request)
    if not usuario:
        return {"erro": "nao autenticado"}
    cursor = DB.cursor()
    cursor.execute("SELECT id, owner, texto FROM notas WHERE id = ?", (note_id,))
    return {"nota": cursor.fetchone()}


@app.post("/notes/import")
async def importar_notas(request: Request):
    corpo = await request.json()
    dados = base64.b64decode(corpo.get("blob", ""))
    # Desserializacao de dados enviados pelo cliente.
    objeto = pickle.loads(dados)
    return {"importado": repr(objeto)[:200]}


@app.get("/preview")
def preview(url: str):
    # Busca qualquer URL informada pelo cliente.
    resposta = requests.get(url, verify=False, timeout=None)
    return {"status": resposta.status_code, "corpo": resposta.text[:2000]}


@app.get("/diag")
def diag(host: str):
    # Host concatenado em comando de shell.
    saida = subprocess.run(f"ping -c 1 {host}", shell=True, capture_output=True, text=True)
    return {"saida": saida.stdout}


@app.get("/files")
def ler_arquivo(name: str):
    caminho = os.path.join(UPLOAD_DIR, name)
    with open(caminho, "r", encoding="utf-8") as arquivo:
        return {"conteudo": arquivo.read()}


@app.get("/admin/users")
def admin_users(request: Request):
    if request.headers.get("X-Admin") != "true":
        return {"erro": "negado"}
    cursor = DB.cursor()
    cursor.execute("SELECT id, email, role FROM users")
    return {"usuarios": cursor.fetchall()}


@app.get("/debug")
def debug():
    # Devolve traceback detalhado ao cliente.
    try:
        1 / 0
    except Exception:
        return {"traceback": traceback.format_exc()}
