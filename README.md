# Mini-plateforme de stockage cloud

Projet final Cloud Computing (ENSA). Plateforme de stockage de fichiers 100 % locale avec Azurite, Azure Functions et Docker.

## Architecture

1. **Stockage** : Azurite, port 10000
2. **API** : Azure Functions (Node.js), port 7071
3. **Interface** : page HTML servie par l'API sur `/api/web`

## Prérequis

- WSL2 avec Ubuntu
- Node.js 20
- Azure Functions Core Tools v4 et Azurite
- Docker Desktop

```bash
npm install -g azure-functions-core-tools@4 --unsafe-perm true
npm install -g azurite
```

## Lancement avec docker-compose

```bash
docker compose up --build
```

Interface : http://localhost:7071/api/web

## Lancement sans Docker

Terminal 1 :
```bash
azurite --blobHost 0.0.0.0 --skipApiVersionCheck --location ~/.azurite
```

Terminal 2 :
```bash
cd api
npm install
func start
```

## Lancement avec Docker seul

Azurite doit tourner sur la machine (voir Terminal 1).

```bash
docker build -t mon-projet-azure:v1 .
CONN="DefaultEndpointsProtocol=http;AccountName=devstoreaccount1;AccountKey=Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw==;BlobEndpoint=http://host.docker.internal:10000/devstoreaccount1;"
docker run -p 7071:7071 -e STORAGE_CONNECTION_STRING="$CONN" -e AzureWebJobsStorage="$CONN" -e PUBLIC_BLOB_ORIGIN=http://localhost:10000 mon-projet-azure:v1
```

La clé utilisée est la clé de test publique d'Azurite, pas un secret.

## Endpoints

| Méthode | URL | Rôle |
|---|---|---|
| POST | `/api/container?container=images` | Créer un conteneur |
| POST | `/api/upload?filename=test.txt` | Uploader un fichier |
| GET | `/api/list` | Lister les fichiers |
| GET | `/api/download?filename=test.txt` | Télécharger un fichier |
| DELETE | `/api/delete?filename=test.txt` | Supprimer un fichier |
| GET | `/api/sas?filename=test.txt&minutes=60` | Générer un lien temporaire |

Le paramètre `container` est optionnel (par défaut : `uploads`).

## Tests

```bash
curl -X POST "http://localhost:7071/api/upload?filename=test.txt" -H "Content-Type: text/plain" --data "Bonjour Azure !"
curl http://localhost:7071/api/list
curl "http://localhost:7071/api/download?filename=test.txt"
curl -X DELETE "http://localhost:7071/api/delete?filename=test.txt"
```

## Gestion des erreurs

| Code | Cas |
|---|---|
| 400 | Paramètre manquant ou invalide |
| 404 | Fichier ou conteneur introuvable |
| 503 | Azurite arrêté |
| 500 | Autre erreur |

## Captures d'écran

Voir le dossier `screenshots/`.
