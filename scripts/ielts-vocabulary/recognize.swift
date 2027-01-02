import Foundation
import Vision
let root="public/ielts/books/"
let re=try! NSRegularExpression(pattern:"[0-9]+|[A-Za-z]+|[^A-Za-z0-9 ]+")
for b in 4...21 {
for p in 1...181 {
 let path=root+"cambridge-\(b)/pages/"+String(format:"page-%03d.jpg",p)
 let out=".local-preview/ielts-words/\(b)-\(p).json"
 if !FileManager.default.fileExists(atPath:path) || FileManager.default.fileExists(atPath:out){continue}
 autoreleasepool {
 let r=VNRecognizeTextRequest()
 r.recognitionLevel = .accurate
 r.usesLanguageCorrection=false
 r.recognitionLanguages=["en-US"]
 let h=VNImageRequestHandler(url: URL(fileURLWithPath:path))
 do{try h.perform([r])
 var list=[[Any]]()
 for obs in r.results ?? [] {
 guard let v=obs.topCandidates(1).first else{continue}
 let s=v.string
 var a=[[Any]]()
 for m in re.matches(in:s,range:NSRange(s.startIndex...,in:s)){
 if let range=Range(m.range,in:s),let box=try? v.boundingBox(for:range)?.boundingBox{
 a.append([String(s[range]),box.minX,1-box.maxY,box.width,box.height])
 }}
 let box=obs.boundingBox
 list.append([s,box.minX,1-box.maxY,box.width,box.height,a])
 }
 try JSONSerialization.data(withJSONObject:list).write(to:URL(fileURLWithPath:out))
 }catch{print(error)}
 }
}
}

import NaturalLanguage
import Foundation
let base = ".local-preview/ielts-words/"
let tagger = NLTagger(tagSchemes: [.lexicalClass, .lemma])
let map: [NLTag:String] = [.noun:"n",.verb:"v",.adjective:"adj",.adverb:"adv",.pronoun:"pron",.determiner:"det",.preposition:"prep",.conjunction:"conj",.interjection:"intj",.number:"num"]
for b in Array(5...21)+[4] {
 var pages = [String:[[String]]]()
 for p in 1...181 {
  autoreleasepool {
   let file="\(b)-\(p).json"
   guard let data = try? Data(contentsOf: URL(fileURLWithPath: base+file)), let lines = try? JSONSerialization.jsonObject(with:data) as? [[Any]] else {return}
   let text = lines.map{$0[0] as! String}.joined(separator:"\n")
   tagger.string=text
   tagger.setLanguage(.english, range:text.startIndex..<text.endIndex)
   var words=[[String]]()
   tagger.enumerateTags(in:text.startIndex..<text.endIndex,unit:.word,scheme:.lexicalClass,options:[.omitWhitespace,.omitPunctuation]){ tag,range in
    let token=String(text[range])
    let lemma=tagger.tag(at:range.lowerBound,unit:.word,scheme:.lemma).0?.rawValue ?? ""
    words.append([token,map[tag ?? .other] ?? "", lemma])
    return true
   }
   pages[String(p)]=words
  }
 }
 try! JSONSerialization.data(withJSONObject:pages).write(to: URL(fileURLWithPath:base+"tags-\(b).json"))
 print(b,pages.count)
}
