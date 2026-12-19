
import pytest

from pydantic import ValidationError

from app.api.v1.endpoints.storefront_settings import (
    DEFAULTS,
    SettingsPayload,
)


def test_va_long_policies_and_contacts():

    data = {
        **DEFAULTS,
        "terms_policy": "a" * 24155,
        "privacy_policy": "é" * 14927,
        "contact_address": "Direccion de prueba",
        "contact_hours": "Lunes a domingo",
    }

    item = SettingsPayload(**data)

    assert len(item.terms_policy) == 24155
    assert len(item.privacy_policy) == 14927

    assert item.contact_address == "Direccion de prueba"
    assert item.contact_hours == "Lunes a domingo"


@pytest.mark.parametrize(
    "text",
    ["a" * 30001, "😀" * 15001],
    ids=["limite-caracteres", "limite-bytes-utf8"],
)
def test_va_policy_limits(text):

    with pytest.raises(ValidationError):

        SettingsPayload(
            **{
                **DEFAULTS,
                "privacy_policy": text,
            }
        )
