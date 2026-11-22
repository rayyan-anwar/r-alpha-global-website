from app.core.csrf import create_csrf_token, verify_csrf_token


def test_csrf_token_round_trips():
    token = create_csrf_token()
    assert verify_csrf_token(token)


def test_csrf_token_rejects_tampering():
    token = create_csrf_token()
    nonce, signature = token.rsplit(".", 1)
    replacement = "0" if signature[0] != "0" else "1"
    assert not verify_csrf_token(f"{nonce}.{replacement}{signature[1:]}")


def test_csrf_token_rejects_missing_and_malformed_values():
    assert not verify_csrf_token(None)
    assert not verify_csrf_token("")
    assert not verify_csrf_token("not-a-signed-token")
    assert not verify_csrf_token(".")
