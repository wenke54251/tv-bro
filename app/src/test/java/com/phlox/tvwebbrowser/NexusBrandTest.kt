package com.phlox.tvwebbrowser

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class NexusBrandTest {
    @Test
    fun independentBuildIdentity() {
        val expected = if (BuildConfig.FLAVOR_webengine == "geckoIncluded")
            "com.tvnexus.browser.gecko" else "com.tvnexus.browser"
        assertTrue(BuildConfig.APPLICATION_ID == expected || BuildConfig.APPLICATION_ID.startsWith("$expected."))
        assertEquals("0.2.0", BuildConfig.VERSION_NAME)
        assertEquals(2, BuildConfig.VERSION_CODE)
        assertFalse(BuildConfig.BUILT_IN_AUTO_UPDATE)
        assertFalse(Config.QWANT_PARTNER)
        assertEquals("https://tvnexus.invalid/appcontent/home/", Config.HOME_PAGE_URL)
    }
}
