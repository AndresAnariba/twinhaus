package com.twinhaus

interface Platform {
    val name: String
}

expect fun getPlatform(): Platform