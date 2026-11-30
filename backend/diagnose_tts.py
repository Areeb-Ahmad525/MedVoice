"""
MedVoice - Standalone Urdu TTS Diagnostic Tool
Diagnoses connectivity to Microsoft Edge TTS voices and fallback TTS services.
Runs independently of FastAPI and React.

Usage:
    cd backend
    python diagnose_tts.py
"""

import sys
import time
import asyncio
import io
import socket
import urllib.request
import urllib.parse

TEST_SENTENCE = "پیناڈول 500 ملی گرام درد اور بخار کے لیے مفید ہے۔"


def check_network():
    print("=" * 65)
    print("1. NETWORK & DNS CONNECTIVITY CHECK")
    print("=" * 65)
    
    hosts = [
        ("Edge TTS WebSocket Host", "speech.platform.bing.com"),
        ("Azure Regional TTS Host", "eastus.tts.speech.microsoft.com"),
        ("Google Translate Host", "translate.google.com"),
    ]
    
    for label, host in hosts:
        try:
            start = time.perf_counter()
            ip = socket.gethostbyname(host)
            elapsed = (time.perf_counter() - start) * 1000
            print(f"  [PASS] {label} ({host}) -> {ip} ({elapsed:.1f}ms)")
        except Exception as exc:
            print(f"  [FAIL] {label} ({host}) -> DNS resolution failed: {exc}")

    # General HTTP ping
    try:
        start = time.perf_counter()
        req = urllib.request.Request(
            "https://www.bing.com",
            headers={"User-Agent": "Mozilla/5.0"}
        )
        with urllib.request.urlopen(req, timeout=5) as res:
            elapsed = (time.perf_counter() - start) * 1000
            print(f"  [PASS] HTTPS ping to www.bing.com -> Status {res.status} ({elapsed:.1f}ms)")
    except Exception as exc:
        print(f"  [WARN] HTTPS ping to www.bing.com -> {exc}")
    print()


async def test_edge_tts_voice(voice_id: str, label: str, timeout_sec: float = 40.0):
    print(f"Testing Voice: {voice_id} ({label})")
    print(f"  Input text: \"{TEST_SENTENCE}\"")
    
    import edge_tts
    
    start_time = time.perf_counter()
    audio_stream = io.BytesIO()
    chunk_count = 0
    audio_bytes_count = 0
    
    try:
        communicate = edge_tts.Communicate(
            text=TEST_SENTENCE,
            voice=voice_id,
            connect_timeout=15,
            receive_timeout=30,
        )
        
        async def _stream():
            nonlocal chunk_count, audio_bytes_count
            async for chunk in communicate.stream():
                if chunk.get("type") == "audio":
                    data = chunk.get("data", b"")
                    if data:
                        chunk_count += 1
                        audio_bytes_count += len(data)
                        audio_stream.write(data)
        
        await asyncio.wait_for(_stream(), timeout=timeout_sec)
        
        duration = time.perf_counter() - start_time
        audio_data = audio_stream.getvalue()
        
        if len(audio_data) > 0:
            print(f"  [SUCCESS] Audio generated successfully!")
            print(f"  - Size: {len(audio_data):,} bytes ({len(audio_data)/1024:.1f} KB)")
            print(f"  - Chunks received: {chunk_count}")
            print(f"  - Duration: {duration:.2f} seconds")
            return True, len(audio_data), duration, None
        else:
            print(f"  [FAIL] Connection completed but 0 audio bytes received.")
            return False, 0, duration, "Zero audio bytes returned"
            
    except asyncio.TimeoutError:
        duration = time.perf_counter() - start_time
        print(f"  [FAIL] Exception raised: TimeoutError (Exceeded {timeout_sec}s limit)")
        print(f"  - Duration before failure: {duration:.2f} seconds")
        print(f"  - Diagnosis: Service server did not send audio within {timeout_sec}s.")
        return False, 0, duration, f"TimeoutError: Exceeded {timeout_sec}s limit"
    except Exception as exc:
        duration = time.perf_counter() - start_time
        exc_type = exc.__class__.__name__
        print(f"  [FAIL] Exception raised: {exc_type}")
        print(f"  - Message: {str(exc).strip()}")
        print(f"  - Duration before failure: {duration:.2f} seconds")
        return False, 0, duration, f"{exc_type}: {str(exc).strip()}"
    finally:
        audio_stream.close()


def test_google_tts_fallback():
    print("Testing Fallback Provider: Google Translate TTS (ur)")
    print(f"  Input text: \"{TEST_SENTENCE}\"")
    
    start_time = time.perf_counter()
    try:
        url = (
            "https://translate.google.com/translate_tts?ie=UTF-8&tl=ur&client=tw-ob&q="
            + urllib.parse.quote(TEST_SENTENCE)
        )
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
        )
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = resp.read()
            duration = time.perf_counter() - start_time
            if resp.status == 200 and len(data) > 1000:
                print(f"  [SUCCESS] Audio generated successfully via Google TTS fallback!")
                print(f"  - Size: {len(data):,} bytes ({len(data)/1024:.1f} KB)")
                print(f"  - Duration: {duration:.2f} seconds")
                return True, len(data), duration, None
            else:
                return False, len(data), duration, f"Unexpected response status {resp.status}"
    except Exception as exc:
        duration = time.perf_counter() - start_time
        exc_type = exc.__class__.__name__
        print(f"  [FAIL] Google TTS fallback failed: {exc_type}: {exc}")
        return False, 0, duration, f"{exc_type}: {exc}"


async def run_diagnostics():
    check_network()
    
    print("=" * 65)
    print("2. VOICE SYNTHESIS BENCHMARKS")
    print("=" * 65)
    
    results = {}
    
    # 1. Test ur-PK-UzmaNeural independently
    success, size, duration, err = await test_edge_tts_voice("ur-PK-UzmaNeural", "Uzma (Female, Pakistan)")
    results["ur-PK-UzmaNeural"] = {"success": success, "size": size, "duration": duration, "error": err}
    print("-" * 65)
    await asyncio.sleep(1.0)
    
    # 2. Test ur-PK-AsadNeural independently
    success, size, duration, err = await test_edge_tts_voice("ur-PK-AsadNeural", "Asad (Male, Pakistan)")
    results["ur-PK-AsadNeural"] = {"success": success, "size": size, "duration": duration, "error": err}
    print("-" * 65)
    await asyncio.sleep(1.0)
    
    # 3. Test Google TTS Fallback independently
    success, size, duration, err = test_google_tts_fallback()
    results["google-fallback-ur"] = {"success": success, "size": size, "duration": duration, "error": err}
    print("-" * 65)
    
    print("\n" + "=" * 65)
    print("3. DIAGNOSTIC SUMMARY")
    print("=" * 65)
    
    for v_id, r in results.items():
        status_str = f"PASS ({r['size']:,} bytes in {r['duration']:.2f}s)" if r["success"] else f"FAIL ({r['error']})"
        print(f"  {v_id:22s}: {status_str}")
        
    print()
    if results["ur-PK-AsadNeural"]["success"]:
        print("  Recommendation: 'ur-PK-AsadNeural' is healthy and should be the primary Urdu voice.")
    elif results["ur-PK-UzmaNeural"]["success"]:
        print("  Recommendation: 'ur-PK-UzmaNeural' is healthy and should be the primary Urdu voice.")
    elif results["google-fallback-ur"]["success"]:
        print("  Recommendation: Edge TTS is blocked or failing; Google TTS fallback is working.")
    else:
        print("  Recommendation: All TTS services failed. Check network or proxy settings.")
    print("=" * 65)
    return results


if __name__ == "__main__":
    asyncio.run(run_diagnostics())
