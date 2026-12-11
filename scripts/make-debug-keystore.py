"""Create the debug signing key used by CI and local builds.

Every GitHub Actions run used to make a fresh random debug key, so a new APK
could not install over the old one. This one file fixes the signature.

The key is public on purpose: it is a debug key, not a release key.

    python -m pip install cryptography
    python scripts/make-debug-keystore.py
"""

from datetime import datetime, timedelta, timezone
from pathlib import Path

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives.serialization import pkcs12
from cryptography.x509.oid import NameOID

OUT = Path(__file__).resolve().parent.parent / "android" / "app" / "tm-debug.p12"
PASSWORD = "android"
ALIAS = "androiddebugkey"


def main() -> None:
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    name = x509.Name(
        [
            x509.NameAttribute(NameOID.COMMON_NAME, "TM-Gym Debug"),
            x509.NameAttribute(NameOID.ORGANIZATION_NAME, "TM-Gym"),
            x509.NameAttribute(NameOID.COUNTRY_NAME, "ID"),
        ]
    )
    now = datetime.now(timezone.utc)
    cert = (
        x509.CertificateBuilder()
        .subject_name(name)
        .issuer_name(name)
        .public_key(key.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(now - timedelta(days=1))
        .not_valid_after(now + timedelta(days=365 * 30))
        .add_extension(x509.BasicConstraints(ca=True, path_length=None), critical=True)
        .sign(key, hashes.SHA256())
    )

    blob = pkcs12.serialize_key_and_certificates(
        name=ALIAS.encode(),
        key=key,
        cert=cert,
        cas=None,
        encryption_algorithm=serialization.BestAvailableEncryption(PASSWORD.encode()),
    )
    OUT.write_bytes(blob)
    print(f"wrote {OUT} ({len(blob)} bytes) alias={ALIAS} storeType=PKCS12")


if __name__ == "__main__":
    main()
